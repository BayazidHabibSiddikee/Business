"use client";

import React, { Component, useEffect, useMemo, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from "firebase/firestore";
import {
  ArrowUp,
  ChevronDown,
  ChevronUp,
  LogIn,
  LogOut,
  MessageSquare,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import {
  auth,
  BUILDER_ADMIN_EMAIL,
  db,
  FORUM_LIMITS,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
} from "@/lib/firebase";
import { COMMUNITY_LINKS } from "./data";
import type { ForumCategory, ForumCommentDoc, ForumPostDoc } from "./types";

const FORUM_CATEGORIES: ForumCategory[] = [
  "General",
  "Feature Request",
  "Bug Report",
  "Pull Request",
  "Showcase",
];

function timestampToMs(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  if (
    value &&
    typeof value === "object" &&
    "seconds" in value &&
    typeof (value as { seconds: number }).seconds === "number"
  ) {
    return (value as { seconds: number }).seconds * 1000;
  }
  return Date.now();
}

function formatRelativeTime(ms: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(ms).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

class ForumErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: error?.message || "Unexpected forum error.",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.05] p-6 space-y-3">
          <p className="text-sm font-semibold text-rose-300">
            Community forum ran into a database error
          </p>
          <p className="text-xs text-zinc-400 break-words">
            Please refresh or try signing in again. If this persists, check
            your Firestore permissions or daily quota.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: "" })}
            className="px-3.5 py-2 text-xs font-medium text-zinc-100 bg-zinc-800 hover:bg-zinc-700 rounded-md transition-colors cursor-pointer"
          >
            Retry Forum
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

interface ThreadCardProps {
  post: ForumPostDoc;
  user: User | null;
  isAdmin: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onRequestSignIn: () => void;
  onDeletePost: (postId: string) => Promise<void>;
}

function ThreadCard({
  post,
  user,
  isAdmin,
  expanded,
  onToggleExpand,
  onRequestSignIn,
  onDeletePost,
}: ThreadCardProps) {
  const [comments, setComments] = useState<ForumCommentDoc[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [upvoterIds, setUpvoterIds] = useState<string[]>([]);
  const [replyText, setReplyText] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);
  const [submittingReply, setSubmittingReply] = useState(false);
  const [togglingVote, setTogglingVote] = useState(false);

  // Subscribe to upvotes count for this thread
  useEffect(() => {
    const upvotesPath = `forumPosts/${post.id}/upvotes`;
    const q = query(
      collection(db, upvotesPath),
      where("visibility", "==", "public"),
      limit(200)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setUpvoterIds(snap.docs.map((d) => d.id));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, upvotesPath);
        } catch {
          // Handled via structured error log
        }
      }
    );
    return () => unsub();
  }, [post.id]);

  // Subscribe to comments when thread is expanded (or track count lazily)
  useEffect(() => {
    const commentsPath = `forumPosts/${post.id}/comments`;
    setCommentsLoading(true);
    const q = query(
      collection(db, commentsPath),
      where("visibility", "==", "public"),
      limit(100)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ForumCommentDoc[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              postId: String(data.postId || post.id),
              authorId: String(data.authorId || ""),
              authorName: String(data.authorName || "Developer"),
              authorPhoto: String(data.authorPhoto || ""),
              body: String(data.body || ""),
              visibility: "public" as const,
              createdAtMs: timestampToMs(data.createdAt),
            };
          })
          .sort((a, b) => a.createdAtMs - b.createdAtMs);
        setComments(list);
        setCommentsLoading(false);
      },
      (error) => {
        setCommentsLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, commentsPath);
        } catch {
          // Structured error logged
        }
      }
    );
    return () => unsub();
  }, [post.id]);

  const hasUpvoted = user ? upvoterIds.includes(user.uid) : false;
  const canDeletePost = Boolean(
    user && (user.uid === post.authorId || isAdmin)
  );

  const handleToggleUpvote = async () => {
    if (!user) {
      onRequestSignIn();
      return;
    }
    if (togglingVote) return;
    setTogglingVote(true);
    const votePath = `forumPosts/${post.id}/upvotes/${user.uid}`;
    try {
      const voteRef = doc(db, "forumPosts", post.id, "upvotes", user.uid);
      if (hasUpvoted) {
        await deleteDoc(voteRef);
      } else {
        await setDoc(voteRef, {
          postId: post.id,
          userId: user.uid,
          visibility: "public",
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          hasUpvoted ? OperationType.DELETE : OperationType.CREATE,
          votePath
        );
      } catch {
        // Error surfaced in logs
      }
    } finally {
      setTogglingVote(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequestSignIn();
      return;
    }
    const cleaned = replyText.trim();
    if (cleaned.length < FORUM_LIMITS.COMMENT_BODY_MIN) {
      setReplyError("Write a comment before posting.");
      return;
    }
    if (cleaned.length > FORUM_LIMITS.COMMENT_BODY_MAX) {
      setReplyError(
        `Comment must be ${FORUM_LIMITS.COMMENT_BODY_MAX} characters or fewer.`
      );
      return;
    }

    setSubmittingReply(true);
    setReplyError(null);
    const commentsPath = `forumPosts/${post.id}/comments`;
    try {
      const safeName =
        (user.displayName || "Developer")
          .trim()
          .slice(0, FORUM_LIMITS.AUTHOR_NAME_MAX) || "Developer";
      const safePhoto = (user.photoURL || "").slice(
        0,
        FORUM_LIMITS.AUTHOR_PHOTO_MAX
      );

      await addDoc(collection(db, "forumPosts", post.id, "comments"), {
        postId: post.id,
        authorId: user.uid,
        authorName: safeName,
        authorPhoto: safePhoto,
        body: cleaned,
        visibility: "public",
        createdAt: serverTimestamp(),
      });
      setReplyText("");
    } catch (error) {
      setReplyError(
        "Could not post comment. Make sure your Google account email is verified."
      );
      try {
        handleFirestoreError(error, OperationType.CREATE, commentsPath);
      } catch {
        // Structured error logged
      }
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    const commentPath = `forumPosts/${post.id}/comments/${commentId}`;
    try {
      await deleteDoc(doc(db, "forumPosts", post.id, "comments", commentId));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, commentPath);
      } catch {
        // Structured error logged
      }
    }
  };

  return (
    <article className="py-6 space-y-4">
      <div className="flex items-start gap-4">
        {/* Upvote Button */}
        <button
          type="button"
          onClick={handleToggleUpvote}
          disabled={togglingVote}
          aria-label={hasUpvoted ? "Remove upvote" : "Upvote thread"}
          className={`flex flex-col items-center justify-center min-w-12 min-h-12 px-2 py-1.5 rounded-md border transition-colors shrink-0 cursor-pointer ${
            hasUpvoted
              ? "border-amber-500/60 bg-amber-500/10 text-amber-300"
              : "border-zinc-800 bg-[#0d0d10] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
          }`}
        >
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-mono text-xs font-semibold tabular-nums mt-0.5">
            {upvoterIds.length}
          </span>
        </button>

        {/* Thread Header & Body */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
            <span className="font-mono text-amber-300/90">{post.category}</span>
            <span aria-hidden="true">·</span>
            <span className="text-zinc-300">{post.authorName}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {formatRelativeTime(post.createdAtMs)}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleExpand}
            className="text-left group block w-full cursor-pointer"
          >
            <h3 className="text-base sm:text-lg font-semibold text-zinc-100 group-hover:text-amber-300 transition-colors">
              {post.title}
            </h3>
          </button>

          <p
            className={`text-sm leading-relaxed text-zinc-400 whitespace-pre-wrap break-words ${
              expanded ? "" : "line-clamp-2"
            }`}
          >
            {post.body}
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-5 text-xs">
            <button
              type="button"
              onClick={onToggleExpand}
              className="inline-flex items-center gap-1.5 font-medium text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">
                {comments.length}{" "}
                {comments.length === 1 ? "comment" : "comments"}
              </span>
              {expanded ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            {canDeletePost && (
              <button
                type="button"
                onClick={() => onDeletePost(post.id)}
                className="inline-flex items-center gap-1 text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete thread
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Expanded Comments Thread */}
      {expanded && (
        <div className="ml-0 sm:ml-16 pt-4 border-t border-zinc-800/70 space-y-5">
          {commentsLoading ? (
            <p className="text-xs text-zinc-500">Loading comments…</p>
          ) : comments.length === 0 ? (
            <p className="text-xs text-zinc-500">
              No comments yet. Start the discussion below.
            </p>
          ) : (
            <div className="divide-y divide-zinc-800/60">
              {comments.map((comment) => {
                const canDeleteComment = Boolean(
                  user && (user.uid === comment.authorId || isAdmin)
                );
                return (
                  <div key={comment.id} className="py-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-zinc-200">
                          {comment.authorName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatRelativeTime(comment.createdAtMs)}
                        </span>
                      </div>
                      {canDeleteComment && (
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(comment.id)}
                          aria-label="Delete comment"
                          className="text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap break-words">
                      {comment.body}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Comment Composer */}
          {user ? (
            <form onSubmit={handlePostComment} className="space-y-2.5">
              <label className="sr-only" htmlFor={`reply-${post.id}`}>
                Add a comment
              </label>
              <textarea
                id={`reply-${post.id}`}
                rows={2}
                maxLength={FORUM_LIMITS.COMMENT_BODY_MAX}
                value={replyText}
                onChange={(e) => {
                  setReplyText(e.target.value);
                  if (replyError) setReplyError(null);
                }}
                placeholder="Write a reply, share a repro command, or link a PR…"
                className="w-full rounded-md border border-zinc-800 bg-[#09090b] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500/70 resize-y"
              />
              {replyError && (
                <p role="alert" className="text-xs text-rose-400">
                  {replyError}
                </p>
              )}
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                  {replyText.length} / {FORUM_LIMITS.COMMENT_BODY_MAX}
                </span>
                <button
                  type="submit"
                  disabled={submittingReply}
                  className="inline-flex min-h-9 items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submittingReply ? "Posting…" : "Post Comment"}
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800/80 bg-[#0d0d10] px-4 py-3 text-xs text-zinc-400">
              <span>Sign in with Google to comment or upvote this thread.</span>
              <button
                type="button"
                onClick={onRequestSignIn}
                className="inline-flex min-h-8 items-center gap-1.5 px-3 py-1 text-xs font-semibold text-zinc-100 bg-zinc-800 hover:bg-zinc-700 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                Sign In to Reply
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function CommunityForumInner() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [posts, setPosts] = useState<ForumPostDoc[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] = useState<"All" | ForumCategory>(
    "All"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);

  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<ForumCategory>("General");
  const [formError, setFormError] = useState<string | null>(null);
  const [submittingPost, setSubmittingPost] = useState(false);

  useEffect(() => {
    void testFirestoreConnection();
    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!authReady) return;
    const postsPath = "forumPosts";
    setPostsLoading(true);
    setPostsError(null);

    const q = query(
      collection(db, postsPath),
      where("visibility", "==", "public"),
      limit(100)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ForumPostDoc[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              authorId: String(data.authorId || ""),
              authorName: String(data.authorName || "Developer"),
              authorPhoto: String(data.authorPhoto || ""),
              title: String(data.title || ""),
              body: String(data.body || ""),
              category: (FORUM_CATEGORIES.includes(data.category)
                ? data.category
                : "General") as ForumCategory,
              visibility: "public" as const,
              createdAtMs: timestampToMs(data.createdAt),
              updatedAtMs: timestampToMs(data.updatedAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setPosts(list);
        setPostsLoading(false);
      },
      (error) => {
        setPostsLoading(false);
        const msg = error instanceof Error ? error.message : String(error);
        if (msg.toLowerCase().includes("quota")) {
          setPostsError(
            "Daily Firestore free-tier quota reached. Quota resets tomorrow."
          );
        } else {
          setPostsError(
            "Unable to load forum threads right now. Please try again shortly."
          );
        }
        try {
          handleFirestoreError(error, OperationType.LIST, postsPath);
        } catch {
          // Structured error logged
        }
      }
    );

    return () => unsub();
  }, [authReady]);

  const isAdmin = Boolean(
    user?.emailVerified && user.email === BUILDER_ADMIN_EMAIL
  );

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (!msg.includes("popup-closed-by-user")) {
        setAuthError(
          "Sign-in popup was blocked or cancelled. Please allow popups and try again."
        );
      }
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await handleSignIn();
      return;
    }

    const cleanedTitle = title.trim();
    const cleanedBody = body.trim();

    if (
      cleanedTitle.length < FORUM_LIMITS.TITLE_MIN ||
      cleanedTitle.length > FORUM_LIMITS.TITLE_MAX
    ) {
      setFormError(
        `Title must be between ${FORUM_LIMITS.TITLE_MIN} and ${FORUM_LIMITS.TITLE_MAX} characters.`
      );
      return;
    }

    if (
      cleanedBody.length < FORUM_LIMITS.POST_BODY_MIN ||
      cleanedBody.length > FORUM_LIMITS.POST_BODY_MAX
    ) {
      setFormError(
        `Body must be between ${FORUM_LIMITS.POST_BODY_MIN} and ${FORUM_LIMITS.POST_BODY_MAX} characters.`
      );
      return;
    }

    setSubmittingPost(true);
    setFormError(null);
    const postsPath = "forumPosts";

    try {
      const safeName =
        (user.displayName || "Developer")
          .trim()
          .slice(0, FORUM_LIMITS.AUTHOR_NAME_MAX) || "Developer";
      const safePhoto = (user.photoURL || "").slice(
        0,
        FORUM_LIMITS.AUTHOR_PHOTO_MAX
      );

      const docRef = await addDoc(collection(db, postsPath), {
        authorId: user.uid,
        authorName: safeName,
        authorPhoto: safePhoto,
        title: cleanedTitle,
        body: cleanedBody,
        category,
        visibility: "public",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setTitle("");
      setBody("");
      setCategory("General");
      setComposerOpen(false);
      setExpandedPostId(docRef.id);
    } catch (error) {
      setFormError(
        "Failed to publish thread. Please verify your Google sign-in and try again."
      );
      try {
        handleFirestoreError(error, OperationType.CREATE, postsPath);
      } catch {
        // Structured error logged
      }
    } finally {
      setSubmittingPost(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    const postPath = `forumPosts/${postId}`;
    try {
      await deleteDoc(doc(db, "forumPosts", postId));
      if (expandedPostId === postId) {
        setExpandedPostId(null);
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, postPath);
      } catch {
        // Structured error logged
      }
    }
  };

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const catMatch =
        activeCategory === "All" || post.category === activeCategory;
      const textMatch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.body.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [posts, activeCategory, searchQuery]);

  return (
    <section
      id="community"
      className="mx-auto max-w-6xl px-6 py-20 border-t border-zinc-800/70"
    >
      <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium text-zinc-400">
            Community Forum · Real-Time Discussions &amp; Comments
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-100">
            Talk about SwordCLI, report issues, and share ideas
          </h2>
          <p className="text-base leading-relaxed text-zinc-400">
            Open discussion board for SwordCLI users and contributors. Ask
            questions, discuss macOS or Windows bugs, propose features, or share
            pull requests you are working on.
          </p>
        </div>

        {/* Auth & New Thread Action Bar */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {user ? (
            <>
              <span className="text-xs text-zinc-400">
                Signed in as{" "}
                <strong className="font-medium text-zinc-200">
                  {user.displayName || "Developer"}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setComposerOpen((prev) => !prev)}
                className="inline-flex min-h-10 items-center gap-1.5 px-4 py-2 text-xs font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {composerOpen ? "Close Composer" : "New Thread"}
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-10 items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-100 border border-zinc-800 hover:border-zinc-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleSignIn}
              className="inline-flex min-h-10 items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Sign In with Google to Post
            </button>
          )}
        </div>
      </div>

      {authError && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-rose-500/30 bg-rose-500/[0.06] px-4 py-3 text-xs text-rose-300"
        >
          {authError}
        </div>
      )}

      {/* New Thread Composer */}
      {composerOpen && user && (
        <form
          onSubmit={handleCreatePost}
          className="mb-8 rounded-xl border border-zinc-800 bg-[#111114] p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-zinc-100">
              Start a new discussion thread
            </h3>
            <span className="text-xs text-zinc-500">
              Visible publicly to all SwordCLI visitors
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-8 space-y-1.5">
              <label
                htmlFor="forum-thread-title"
                className="block text-xs font-medium text-zinc-300"
              >
                Thread title
              </label>
              <input
                id="forum-thread-title"
                type="text"
                required
                minLength={FORUM_LIMITS.TITLE_MIN}
                maxLength={FORUM_LIMITS.TITLE_MAX}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g. Support for DeepSeek local endpoint on Windows PowerShell"
                className="w-full min-h-10 rounded-md border border-zinc-800 bg-[#09090b] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500/70"
              />
            </div>

            <div className="sm:col-span-4 space-y-1.5">
              <label
                htmlFor="forum-thread-category"
                className="block text-xs font-medium text-zinc-300"
              >
                Topic
              </label>
              <select
                id="forum-thread-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ForumCategory)}
                className="w-full min-h-10 rounded-md border border-zinc-800 bg-[#09090b] px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-amber-500/70 cursor-pointer"
              >
                {FORUM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="forum-thread-body"
              className="block text-xs font-medium text-zinc-300"
            >
              Details
            </label>
            <textarea
              id="forum-thread-body"
              rows={4}
              required
              minLength={FORUM_LIMITS.POST_BODY_MIN}
              maxLength={FORUM_LIMITS.POST_BODY_MAX}
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="Share what you tried, paste terminal output, or link your PR branch…"
              className="w-full rounded-md border border-zinc-800 bg-[#09090b] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500/70 resize-y"
            />
          </div>

          {formError && (
            <p role="alert" className="text-xs text-rose-400">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
              {body.length} / {FORUM_LIMITS.POST_BODY_MAX} characters
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="min-h-9 px-3.5 py-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100 border border-zinc-800 rounded-md transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingPost}
                className="min-h-9 px-4 py-1.5 text-xs font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 rounded-md transition-colors cursor-pointer"
              >
                {submittingPost ? "Publishing…" : "Publish Thread"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label="Filter forum threads by topic"
          className="inline-flex flex-wrap items-center gap-1 rounded-md border border-zinc-800 bg-[#111114] p-1"
        >
          {(["All", ...FORUM_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === cat
                  ? "bg-zinc-800 text-zinc-100"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label className="sr-only" htmlFor="forum-search">
            Search forum threads
          </label>
          <input
            id="forum-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search discussions…"
            className="w-full md:w-64 min-h-9 rounded-md border border-zinc-800 bg-[#111114] px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500/70"
          />
        </div>
      </div>

      {/* Forum Thread List */}
      <div className="rounded-xl border border-zinc-800/80 bg-[#111114] px-6">
        {postsLoading ? (
          <div className="py-12 text-center text-sm text-zinc-500">
            Loading community discussions…
          </div>
        ) : postsError ? (
          <div className="py-10 text-center space-y-2">
            <p className="text-sm text-rose-300">{postsError}</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="py-14 text-center space-y-4">
            <p className="text-base font-medium text-zinc-200">
              {posts.length === 0
                ? "No discussions yet — start the first thread"
                : "No threads match this filter"}
            </p>
            <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
              Ask about macOS or Windows setup, suggest an agent workflow, or
              link a pull request you want reviewed.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {user ? (
                <button
                  type="button"
                  onClick={() => setComposerOpen(true)}
                  className="inline-flex min-h-10 items-center gap-1.5 px-4 py-2 text-xs font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Create First Thread
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="inline-flex min-h-10 items-center gap-1.5 px-4 py-2 text-xs font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors cursor-pointer"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Sign In with Google to Post
                </button>
              )}
              <a
                href={COMMUNITY_LINKS.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 px-4 py-2 text-xs font-medium text-zinc-300 hover:text-zinc-100 border border-zinc-800 hover:border-zinc-700 rounded-md transition-colors"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Check Daily Status on Telegram
              </a>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/80">
            {filteredPosts.map((post) => (
              <ThreadCard
                key={post.id}
                post={post}
                user={user}
                isAdmin={isAdmin}
                expanded={expandedPostId === post.id}
                onToggleExpand={() =>
                  setExpandedPostId((prev) =>
                    prev === post.id ? null : post.id
                  )
                }
                onRequestSignIn={handleSignIn}
                onDeletePost={handleDeletePost}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function CommunityForum() {
  return (
    <ForumErrorBoundary>
      <CommunityForumInner />
    </ForumErrorBoundary>
  );
}
