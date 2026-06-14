"use client";

import React, { useState, useEffect } from "react";
import { useAuth, UserRole } from "@/providers/AuthProvider";
import LeftSidebar from "@/components/layout/LeftSidebar";
import RightSidebar from "@/components/layout/RightSidebar";
import NewPostInput from "@/components/layout/NewPostInput";
import PostCard, { PostType } from "@/components/layout/PostCard";
import ProductCard, { ProductType } from "@/components/layout/ProductCard";
import { 
  Bell, 
  Mail, 
  ShoppingBag, 
  User as UserIcon, 
  Sparkles, 
  TrendingUp, 
  Tv, 
  MessageSquare,
  ShieldCheck,
  Send,
  Trash2,
  Calendar,
  Layers,
  Coins,
  Check,
  Heart,
  Repeat2,
  Home,
  AlertTriangle
} from "lucide-react";
import { cn } from "@/lib/utils";

// Server Actions Import
import { 
  getPosts, 
  createPost, 
  toggleLike, 
  toggleBookmark, 
  repost, 
  sendTip 
} from "@/app/actions/social";
import { 
  getProducts, 
  createOrder 
} from "@/app/actions/marketplace";
import { 
  getNotifications, 
  getDMs, 
  sendDM 
} from "@/app/actions/messages";

// Mock Fallback Data (In case Database is not connected/ready)
const FALLBACK_POSTS: PostType[] = [
  {
    id: "post-1",
    user: {
      displayName: "GUMI Channel 🌟",
      username: "gumi_ch",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=gumi",
      role: "VTUBER",
      streamStatus: "LIVE",
    },
    content: "Chào cả nhà! Mình chuẩn bị lên sóng lúc 20:00 tối nay để tiếp tục hoàn thiện rigging cho mẫu Live2D mới này nhé. Mọi người ghé xem ủng hộ nha! #VTuberVN #Live2D #VTuberModel (Simulation Mode)",
    mediaUrl: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80",
    likesCount: 142,
    repostsCount: 38,
    repliesCount: 12,
    isLiked: false,
    isBookmarked: false,
    createdAt: "10 phút trước",
  },
  {
    id: "post-2",
    user: {
      displayName: "RigArt_Studio 🎨",
      username: "rigart_studio",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=art",
      role: "VTUBER",
      streamStatus: "OFFLINE",
    },
    content: "Vừa hoàn thành xong project overlay phong cách Cyberpunk Neon cực đẹp cho một bạn VTuber ẩn danh. Các bạn thấy sao? Chi tiết đặt hàng có ở link Marketplace bên dưới nhé! #CommissionOpen #VTuberAsset",
    mediaUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80",
    likesCount: 88,
    repostsCount: 14,
    repliesCount: 6,
    isLiked: true,
    isBookmarked: false,
    createdAt: "2 giờ trước",
  },
];

const FALLBACK_PRODUCTS: ProductType[] = [
  {
    id: "prod-1",
    title: "Mẫu Live2D Girl Anime (Full Rigging & PSD)",
    description: "Model Live2D thiết kế chuyên nghiệp, đầy đủ các biểu cảm (Vui, Buồn, Giận, Ngại ngùng), sẵn sàng sử dụng trong VTube Studio. Tương thích hoàn toàn với iOS camera tracking.",
    price: 3500000,
    category: "LIVE2D_MODEL",
    mediaUrl: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=500&auto=format&fit=crop&q=80",
    seller: {
      displayName: "GUMI Channel 🌟",
      username: "gumi_ch",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=gumi",
    },
    isDigital: true,
    stock: 1,
  },
  {
    id: "prod-2",
    title: "Animated Stream Overlay Pack - Cyberpunk Neon",
    description: "Bộ Kit Overlay hoàn chỉnh gồm: Màn hình chờ stream (Starting Soon, Be Right Back, Ending), khung Webcam chat, hộp chat, và các nút thông tin xã hội động.",
    price: 250000,
    category: "OVERLAY",
    mediaUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80",
    seller: {
      displayName: "RigArt_Studio 🎨",
      username: "rigart_studio",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=art",
    },
    isDigital: true,
    stock: -1,
  },
];

const FALLBACK_NOTIFICATIONS = [
  {
    id: "notif-1",
    sender: {
      displayName: "DDO Fanboy 🦊",
      username: "ddo_fanboy",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=ddo",
    },
    type: "LIKE",
    content: "đã thích bài viết của bạn.",
    time: "2 phút trước",
    isRead: false,
  },
];

const FALLBACK_MESSAGES = [
  { id: "m-1", senderId: "fan-1", text: "Chào bạn Gumi! Mình rất thích mẫu Live2D model của bạn. Mình muốn hỏi xem bạn còn nhận làm commission không ạ?", time: "16:04" },
];

export default function HomeFeed() {
  const { user, updateUser } = useAuth();
  
  // Navigation & View states
  const [currentTab, setCurrentTab] = useState("feed");
  const [feedTab, setFeedTab] = useState("for-you");
  const [posts, setPosts] = useState<PostType[]>(FALLBACK_POSTS);
  const [products, setProducts] = useState<ProductType[]>(FALLBACK_PRODUCTS);
  const [notifications, setNotifications] = useState(FALLBACK_NOTIFICATIONS);
  const [messages, setMessages] = useState(FALLBACK_MESSAGES);
  const [chatText, setChatText] = useState("");
  
  // DB status check
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);

  // Shopping Cart & Checkout states
  const [cart, setCart] = useState<ProductType[]>([]);
  const [showCartModal, setShowCartModal] = useState(false);
  const [checkoutStatus, setCheckoutStatus] = useState<"idle" | "loading" | "success">("idle");

  // Post modal input
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);

  // Load data from Server Actions on mount
  useEffect(() => {
    async function loadData() {
      if (!user) return;
      try {
        const dbPosts = await getPosts(user.id);
        const dbProducts = await getProducts();
        const dbNotifs = await getNotifications(user.id);
        const dbMessages = await getDMs(user.id, user.role === "VTUBER" ? "fan-1" : "vtuber-1");

        // Verify loaded data length/integrity before switching state
        if (dbPosts.length > 0) setPosts(dbPosts);
        if (dbProducts.length > 0) setProducts(dbProducts);
        if (dbNotifs.length > 0) setNotifications(dbNotifs);
        if (dbMessages.length > 0) setMessages(dbMessages);
        
        setDbConnected(true);
      } catch (error) {
        console.warn("Database connection failed. Falling back to simulation mode...", error);
        setDbConnected(false);
      }
    }
    loadData();
  }, [user]);

  // Social Actions
  const handleAddPost = async (content: string, mediaUrl?: string) => {
    if (!user) return;

    if (dbConnected) {
      const res = await createPost(user.id, content, mediaUrl);
      if (res.success) {
        // Reload posts
        const freshPosts = await getPosts(user.id);
        setPosts(freshPosts);
      } else {
        alert("Không thể đăng bài lên database!");
      }
    } else {
      // Local fallback simulation
      const newPost: PostType = {
        id: `post-${Date.now()}`,
        user: {
          displayName: user.displayName,
          username: user.username,
          avatarUrl: user.avatarUrl,
          role: user.role,
          streamStatus: user.role === "VTUBER" ? user.streamStatus : "OFFLINE",
        },
        content,
        mediaUrl,
        likesCount: 0,
        repostsCount: 0,
        repliesCount: 0,
        isLiked: false,
        isBookmarked: false,
        createdAt: "Vừa xong",
      };
      setPosts([newPost, ...posts]);
    }
    setIsPostModalOpen(false);
  };

  const handleLike = async (id: string) => {
    if (!user) return;

    if (dbConnected) {
      const res = await toggleLike(id, user.id);
      if (res.success) {
        const freshPosts = await getPosts(user.id);
        setPosts(freshPosts);
        // Refresh notifications if liked
        const freshNotifs = await getNotifications(user.id);
        setNotifications(freshNotifs);
      }
    } else {
      // Simulation
      setPosts(
        posts.map((post) => {
          if (post.id === id) {
            const isLiked = !post.isLiked;
            return {
              ...post,
              isLiked,
              likesCount: isLiked ? post.likesCount + 1 : post.likesCount - 1,
            };
          }
          return post;
        })
      );
    }
  };

  const handleRepost = async (id: string) => {
    if (!user) return;

    if (dbConnected) {
      const res = await repost(id, user.id);
      if (res.success) {
        const freshPosts = await getPosts(user.id);
        setPosts(freshPosts);
      }
    } else {
      setPosts(
        posts.map((post) => {
          if (post.id === id) {
            return {
              ...post,
              repostsCount: post.repostsCount + 1,
            };
          }
          return post;
        })
      );
    }
  };

  const handleBookmark = async (id: string) => {
    if (!user) return;

    if (dbConnected) {
      const res = await toggleBookmark(id, user.id);
      if (res.success) {
        const freshPosts = await getPosts(user.id);
        setPosts(freshPosts);
      }
    } else {
      setPosts(
        posts.map((post) => {
          if (post.id === id) {
            return {
              ...post,
              isBookmarked: !post.isBookmarked,
            };
          }
          return post;
        })
      );
    }
  };

  const handleTip = async (id: string, amount: number, message: string) => {
    if (!user) return;
    const targetPost = posts.find((p) => p.id === id);
    if (!targetPost) return;

    if (dbConnected) {
      // Find database user id for target post owner (fallback to receiver-1 if simulation)
      const res = await sendTip(id, user.id, "vtuber-1", amount, message);
      if (res.success) {
        alert(`Bạn đã donate thành công ${amount.toLocaleString()} ₫ cho VTuber!`);
      }
    } else {
      // Local simulation
      alert(`Bạn đã donate thành công ${amount.toLocaleString()} ₫ cho @${targetPost.user.username}!`);
      const newNotif = {
        id: `notif-${Date.now()}`,
        sender: {
          displayName: user.displayName,
          username: user.username,
          avatarUrl: user.avatarUrl,
        },
        type: "TIP",
        content: `đã donate ${amount.toLocaleString()} ₫ kèm tin nhắn: "${message || "Chúc bạn stream vui vẻ!"}"`,
        time: "Vừa xong",
        isRead: false,
      };
      setNotifications([newNotif, ...notifications]);
    }
  };

  // Marketplace Actions
  const handleAddToCart = (product: ProductType) => {
    if (cart.some((item) => item.id === product.id)) {
      alert("Sản phẩm đã có trong giỏ hàng!");
      return;
    }
    setCart([...cart, product]);
    setShowCartModal(true);
  };

  const handleCheckout = async () => {
    if (cart.length === 0 || !user) return;
    setCheckoutStatus("loading");

    if (dbConnected) {
      for (const item of cart) {
        await createOrder(user.id, item.id);
      }
      
      setTimeout(async () => {
        setCheckoutStatus("success");
        // Reload data
        const freshProducts = await getProducts();
        setProducts(freshProducts);
        const freshNotifs = await getNotifications(user.id);
        setNotifications(freshNotifs);
        setCart([]);
      }, 1200);
    } else {
      // Local Simulation latency
      setTimeout(() => {
        setCheckoutStatus("success");
        const orderNotifications = cart.map((item, index) => ({
          id: `notif-${Date.now()}-${index}`,
          sender: {
            displayName: item.seller.displayName,
            username: item.seller.username,
            avatarUrl: item.seller.avatarUrl,
          },
          type: "ORDER",
          content: `Đơn hàng đã thanh toán thành công! Bạn có thể tải ngay tài nguyên '${item.title}' của bạn.`,
          time: "Vừa xong",
          isRead: false,
        }));
        setNotifications([...orderNotifications, ...notifications]);
        setCart([]);
      }, 1500);
    }
  };

  const handleRemoveFromCart = (id: string) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  // Messaging / DM Actions
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim() || !user) return;

    const receiverId = user.role === "VTUBER" ? "fan-1" : "vtuber-1";

    if (dbConnected) {
      const res = await sendDM(user.id, receiverId, chatText);
      if (res.success && res.message) {
        setMessages([...messages, res.message]);
        setChatText("");

        // Trigger dynamic refresh for response
        setTimeout(async () => {
          const freshDMs = await getDMs(user.id, receiverId);
          setMessages(freshDMs);
        }, 1500);
      }
    } else {
      const newMsg = {
        id: `m-${Date.now()}`,
        senderId: user.id,
        text: chatText,
        time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages([...messages, newMsg]);
      setChatText("");

      if (user.role === "FAN") {
        setTimeout(() => {
          const replyMsg = {
            id: `m-${Date.now() + 1}`,
            senderId: "vtuber-1",
            text: "Cảm ơn bạn đã nhắn tin! Gumi đang offline chuẩn bị bài đăng, mình sẽ phản hồi chi tiết lại file mô tả của bạn sớm nhé! 💖",
            time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
          };
          setMessages((prev) => [...prev, replyMsg]);
        }, 2000);
      }
    }
  };

  const handleSelectProduct = (productId: string) => {
    setCurrentTab("marketplace");
    const item = products.find((p) => p.id === productId);
    if (item) {
      alert(`Đang mở chi tiết: ${item.title}`);
    }
  };

  const handleSelectHashtag = (hashtag: string) => {
    setCurrentTab("feed");
    setFeedTab("for-you");
    const filtered = FALLBACK_POSTS.filter((p) => p.content.includes(hashtag));
    if (filtered.length > 0) {
      setPosts(filtered);
    } else {
      setPosts(FALLBACK_POSTS);
    }
  };

  return (
    <div className="flex justify-center max-w-[1250px] mx-auto w-full min-h-screen bg-bg-dark text-text-main relative">
      
      {/* Resilient simulation warning banner */}
      {dbConnected === false && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-bg-dark font-bold text-xs py-2 px-4 flex items-center justify-center gap-2 shadow-md">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Hệ thống đang chạy giả lập (Simulation Mode) vì chưa kết nối cơ sở dữ liệu. Cấu hìnhDATABASE_URL trong .env để kết nối PostgreSQL.</span>
        </div>
      )}

      {/* 1. Left Sidebar Column */}
      <LeftSidebar 
        currentTab={currentTab} 
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          if (tab === "feed") setPosts(dbConnected ? posts : FALLBACK_POSTS);
        }}
        onOpenPostModal={() => setIsPostModalOpen(true)}
      />

      {/* 2. Middle Main Feed Column */}
      <main className={cn(
        "flex-1 max-w-[625px] border-r border-border-dark min-h-screen flex flex-col relative pb-16 sm:pb-0",
        dbConnected === false && "pt-8"
      )}>
        
        {/* Header */}
        <header className="sticky top-0 z-45 glass-panel border-b border-border-dark px-4 py-3.5 flex justify-between items-center backdrop-blur">
          <div className="flex flex-col">
            <h2 className="font-heading text-lg tracking-wider text-white uppercase">
              {currentTab === "feed" && "Bảng tin"}
              {currentTab === "notifications" && "Thông báo"}
              {currentTab === "messages" && "Hộp thư DMs"}
              {currentTab === "marketplace" && "Chợ tài nguyên VTuber"}
              {currentTab === "profile" && "Hồ sơ VTuber"}
            </h2>
            <span className="text-[10px] text-text-muted font-bold">
              {currentTab === "feed" && "Khám phá thế giới VTuber"}
              {currentTab === "notifications" && "Cập nhật hoạt động mới nhất"}
              {currentTab === "messages" && `Đang chat cùng Gumi Channel`}
              {currentTab === "marketplace" && "Mô hình Live2D, Rigging, Art, Emotes"}
              {currentTab === "profile" && `@${user?.username || "vtuber"}`}
            </span>
          </div>

          {currentTab === "marketplace" && (
            <button 
              onClick={() => setShowCartModal(true)}
              className="relative p-2 text-text-muted hover:text-white bg-bg-card border border-border-dark rounded-xl cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5 text-secondary" />
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-cta text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {cart.length}
                </span>
              )}
            </button>
          )}
        </header>

        {/* Dynamic Tab Views */}

        {/* A. HOME FEED TAB VIEW */}
        {currentTab === "feed" && (
          <div className="flex flex-col flex-1">
            {/* Feed Filter Switcher */}
            <div className="flex border-b border-border-dark bg-bg-card/20 text-sm font-semibold">
              <button
                onClick={() => setFeedTab("for-you")}
                className={cn(
                  "flex-1 py-3 text-center border-b-2 cursor-pointer transition-colors",
                  feedTab === "for-you" 
                    ? "border-primary text-white font-bold bg-primary/5" 
                    : "border-transparent text-text-muted hover:text-white"
                )}
              >
                Dành cho bạn
              </button>
              <button
                onClick={() => setFeedTab("live")}
                className={cn(
                  "flex-1 py-3 text-center border-b-2 cursor-pointer transition-colors flex items-center justify-center gap-1.5",
                  feedTab === "live" 
                    ? "border-cta text-white font-bold bg-cta/5" 
                    : "border-transparent text-text-muted hover:text-white"
                )}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-cta animate-ping" />
                Đang Live
              </button>
              <button
                onClick={() => setFeedTab("marketplace")}
                className={cn(
                  "flex-1 py-3 text-center border-b-2 cursor-pointer transition-colors",
                  feedTab === "marketplace" 
                    ? "border-secondary text-white font-bold bg-secondary/5" 
                    : "border-transparent text-text-muted hover:text-white"
                )}
              >
                Chợ nổi bật
              </button>
            </div>

            {/* Quick Post Box */}
            <NewPostInput onAddPost={handleAddPost} />

            {/* Posts Feed Stream */}
            <div className="flex flex-col flex-1 divide-y divide-border-dark">
              {posts.length > 0 ? (
                posts
                  .filter((p) => {
                    if (feedTab === "live") return p.user.streamStatus === "LIVE";
                    if (feedTab === "marketplace") return p.content.includes("Commission") || p.content.includes("Asset");
                    return true;
                  })
                  .map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      onLike={handleLike}
                      onRepost={handleRepost}
                      onBookmark={handleBookmark}
                      onTip={handleTip}
                    />
                  ))
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-text-muted">
                  <Tv className="w-10 h-10 mb-2 opacity-30 text-cta" />
                  <p className="text-sm">Không có bài viết nào phù hợp.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* B. NOTIFICATIONS TAB VIEW */}
        {currentTab === "notifications" && (
          <div className="flex flex-col flex-1 divide-y divide-border-dark">
            {notifications.map((notif) => (
              <div 
                key={notif.id} 
                className={cn(
                  "p-4 flex gap-3.5 items-start transition-colors",
                  notif.isRead ? "bg-transparent" : "bg-primary/5 border-l-2 border-primary"
                )}
              >
                <div className="mt-1">
                  {notif.type === "LIKE" && <Heart className="w-5 h-5 text-cta fill-cta" />}
                  {notif.type === "REPOST" && <Repeat2 className="w-5 h-5 text-green-400" />}
                  {notif.type === "ORDER" && <ShoppingBag className="w-5 h-5 text-secondary" />}
                  {notif.type === "TIP" && <Coins className="w-5 h-5 text-yellow-400" />}
                </div>
                <div className="flex-1 flex gap-3 items-center justify-between">
                  <div className="flex gap-2.5 items-center">
                    <img 
                      src={notif.sender.avatarUrl} 
                      alt="" 
                      className="w-8 h-8 rounded-full border border-border-dark bg-bg-card"
                    />
                    <div className="text-sm leading-snug">
                      <span className="font-bold text-white">@{notif.sender.username}</span>{" "}
                      <span className="text-text-main">{notif.content}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-text-muted shrink-0">{notif.time}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* C. DIRECT MESSAGES TAB VIEW */}
        {currentTab === "messages" && (
          <div className="flex flex-col flex-1 h-[calc(100vh-120px)] justify-between bg-bg-card/10">
            <div className="p-3 border-b border-border-dark bg-bg-card/40 flex items-center gap-3">
              <div className="relative">
                <img
                  src="https://api.dicebear.com/7.x/adventurer/svg?seed=gumi"
                  alt="Gumi"
                  className="w-10 h-10 rounded-full border-2 border-cta bg-bg-card"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-500 border border-bg-dark" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-sm text-white">GUMI Channel 🌟</span>
                <span className="text-[10px] text-cta font-semibold">Đang hoạt động (Live 2D Creator)</span>
              </div>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 scroll-smooth">
              {messages.map((msg) => {
                const isMe = msg.senderId === user?.id;
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col max-w-[75%] gap-1.5",
                      isMe ? "self-end items-end" : "self-start items-start"
                    )}
                  >
                    <div
                      className={cn(
                        "p-3 rounded-2xl text-sm leading-relaxed block-border shadow-none",
                        isMe 
                          ? "bg-primary text-white border-primary" 
                          : "bg-bg-card border-border-dark text-text-main"
                      )}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-text-muted px-1">{msg.time}</span>
                  </div>
                );
              })}
            </div>

            {/* Message Input Form */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-border-dark bg-bg-dark flex gap-2">
              <input
                type="text"
                placeholder="Nhập tin nhắn..."
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                className="flex-1 bg-bg-card border border-border-dark rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                disabled={!chatText.trim()}
                className="p-3 rounded-xl block-btn-primary disabled:opacity-50 disabled:pointer-events-none cursor-pointer flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* D. MARKETPLACE TAB VIEW */}
        {currentTab === "marketplace" && (
          <div className="p-4 flex flex-col gap-4">
            <div className="rounded-2xl p-5 bg-gradient-to-r from-primary/30 to-cta/30 border border-border-dark flex flex-col gap-2 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 font-heading text-8xl pointer-events-none select-none">
                STORE
              </div>
              <h3 className="font-heading text-base text-white tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-secondary" />
                GIAN HÀNG ASSETS VTUBER
              </h3>
              <p className="text-xs text-text-muted max-w-sm leading-relaxed">
                Tất cả tài nguyên đi kèm cam kết bản quyền, tải xuống tức thì (Instant Download) và an toàn tuyệt đối.
              </p>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-4">
              {products.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          </div>
        )}

        {/* E. PROFILE TAB VIEW */}
        {currentTab === "profile" && user && (
          <div className="flex flex-col flex-1">
            {/* Banner Image */}
            <div className="h-44 bg-bg-card/50 relative border-b border-border-dark overflow-hidden shrink-0">
              <img
                src={user.bannerUrl}
                alt="Banner"
                className="w-full h-full object-cover"
              />
              {user.role === "VTUBER" && user.streamStatus === "LIVE" && (
                <span className="absolute top-4 right-4 bg-cta text-white font-heading text-xs px-3 py-1 rounded-full live-indicator flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                  ĐANG LIVE STREAMING
                </span>
              )}
            </div>

            {/* Avatar & Action Button block */}
            <div className="px-4 flex justify-between items-end -mt-10 relative z-10 shrink-0">
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                className={cn(
                  "w-20 h-20 rounded-full bg-bg-dark border-4",
                  user.role === "VTUBER" ? "border-cta" : "border-primary"
                )}
              />

              {user.role === "VTUBER" ? (
                <div className="flex gap-2">
                  <a
                    href={user.streamUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 text-xs font-heading bg-cta text-white rounded-xl border-2 border-bg-dark block-btn-cta cursor-pointer text-center"
                  >
                    XEM STREAM
                  </a>
                  <button 
                    onClick={() => {
                      updateUser({ commissionStatus: !user.commissionStatus });
                    }}
                    className={cn(
                      "px-4 py-2 text-xs font-semibold rounded-xl border cursor-pointer text-center transition-all",
                      user.commissionStatus 
                        ? "border-green-500/50 bg-green-500/10 text-green-400" 
                        : "border-border-dark bg-bg-card/50 text-text-muted"
                    )}
                  >
                    Commission: {user.commissionStatus ? "MỞ" : "ĐÓNG"}
                  </button>
                </div>
              ) : (
                <button className="px-4 py-2 text-xs font-semibold rounded-xl border border-border-dark bg-bg-card/50 hover:bg-bg-card text-white cursor-pointer">
                  Chỉnh sửa hồ sơ
                </button>
              )}
            </div>

            {/* Profile Info */}
            <div className="p-4 flex flex-col gap-3 border-b border-border-dark shrink-0">
              <div className="flex flex-col">
                <h3 className="font-bold text-lg text-white flex items-center gap-1.5">
                  {user.displayName}
                  {user.role === "VTUBER" && (
                    <span className="text-xs bg-cta/15 text-cta border border-cta/30 px-2.5 py-0.5 rounded-full font-bold">
                      VTuber Partner
                    </span>
                  )}
                </h3>
                <span className="text-sm text-text-muted">@{user.username}</span>
              </div>

              <p className="text-sm text-text-main leading-relaxed">
                {user.bio}
              </p>

              {user.role === "VTUBER" && (
                <div className="grid grid-cols-2 gap-3 mt-2 text-xs">
                  {/* Stream Schedule */}
                  <div className="p-3 rounded-xl bg-bg-card/30 border border-border-dark flex items-start gap-2.5">
                    <Calendar className="w-5 h-5 text-secondary shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-[10px] text-text-muted font-bold uppercase">Lịch Stream:</span>
                      <span className="font-semibold text-white mt-0.5">{user.scheduleText || "Chưa thiết lập"}</span>
                    </div>
                  </div>

                  {/* Commission Notice */}
                  <div className="p-3 rounded-xl bg-bg-card/30 border border-border-dark flex items-start gap-2.5">
                    <Layers className="w-5 h-5 text-primary shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-[10px] text-text-muted font-bold uppercase">Commission Info:</span>
                      <span className="font-semibold text-white mt-0.5 leading-snug truncate max-w-[180px]">
                        {user.commissionInfo || "Không nhận Commission"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Showcased models (Only for VTuber profiles) */}
            {user.role === "VTUBER" && (
              <div className="p-4 border-b border-border-dark shrink-0 flex flex-col gap-3">
                <h4 className="font-heading text-xs text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-cta" />
                  Mẫu Live2D Showcase (Xem trước 3D)
                </h4>
                <div className="w-full aspect-video bg-bg-dark rounded-2xl overflow-hidden border border-border-dark relative flex items-center justify-center group">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
                  <img
                    src="https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=600&auto=format&fit=crop&q=80"
                    alt="Live2D model showcase"
                    className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-102 transition-transform duration-300"
                  />
                  <div className="relative z-20 text-center flex flex-col items-center gap-2 p-4">
                    <div className="w-12 h-12 rounded-full bg-cta/20 border border-cta flex items-center justify-center text-white font-bold animate-pulse">
                      3D
                    </div>
                    <span className="text-sm font-bold text-white">Mẫu Thử Nghiệm Tương Tác Live2D</span>
                    <span className="text-xs text-text-muted max-w-[280px]">Bấm vào để kích hoạt bộ điều khiển chuyển động đầu và mắt mẫu nhân vật.</span>
                  </div>
                </div>
              </div>
            )}

            {/* Posts Switcher */}
            <div className="flex flex-col flex-1">
              <div className="flex border-b border-border-dark bg-bg-card/10 text-sm font-semibold sticky top-[68px] z-30">
                <span className="flex-1 py-3 text-center border-b-2 border-primary text-white font-bold bg-primary/5">
                  Bài đăng gần đây
                </span>
                <span className="flex-1 py-3 text-center border-b-2 border-transparent text-text-muted opacity-50 cursor-not-allowed">
                  Gian hàng cá nhân
                </span>
              </div>
              <div className="flex flex-col divide-y divide-border-dark flex-1">
                {posts.filter(p => p.user.username === user.username).map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onLike={handleLike}
                    onRepost={handleRepost}
                    onBookmark={handleBookmark}
                    onTip={handleTip}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 3. Right Widgets Sidebar Column */}
      <RightSidebar 
        onSelectProduct={handleSelectProduct}
        onSelectHashtag={handleSelectHashtag}
      />

      {/* 4. Global Post Overlay Modal */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="bg-bg-card border-2 border-border-dark rounded-2xl max-w-lg w-full p-4 relative block-border shadow-none">
            <h3 className="font-heading text-sm text-white mb-4 uppercase tracking-wider">ĐĂNG BÀI VIẾT MỚI</h3>
            <NewPostInput 
              onAddPost={handleAddPost} 
              placeholderText="Hôm nay cộng đồng VTuber của bạn thế nào? Gõ nội dung đăng bài ở đây..."
            />
            <button 
              onClick={() => setIsPostModalOpen(false)}
              className="absolute top-4 right-4 text-xs font-semibold text-text-muted hover:text-white cursor-pointer"
            >
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* 5. Shopping Cart Overlay Modal */}
      {showCartModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="bg-bg-card border-2 border-border-dark p-6 rounded-2xl max-w-md w-full relative block-border shadow-none flex flex-col gap-4">
            
            <div className="flex justify-between items-center border-b border-border-dark pb-3">
              <h3 className="font-heading text-sm text-white tracking-wider flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-primary" />
                GIỎ HÀNG CỦA BẠN
              </h3>
              <button 
                onClick={() => {
                  setShowCartModal(false);
                  setCheckoutStatus("idle");
                }}
                className="text-xs font-semibold text-text-muted hover:text-white cursor-pointer"
              >
                Đóng
              </button>
            </div>

            {checkoutStatus === "idle" && (
              <>
                {cart.length > 0 ? (
                  <div className="flex flex-col gap-3 max-h-[250px] overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <div 
                        key={item.id} 
                        className="flex gap-3 justify-between items-center p-2 rounded-xl bg-bg-dark border border-border-dark/60"
                      >
                        <img src={item.mediaUrl} alt="" className="w-10 h-10 object-cover rounded" />
                        <div className="flex-1 flex flex-col min-w-0">
                          <span className="font-bold text-xs text-white truncate">{item.title}</span>
                          <span className="text-[10px] text-text-muted">Bởi @{item.seller.username}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-cta shrink-0">{item.price.toLocaleString()} ₫</span>
                          <button 
                            onClick={() => handleRemoveFromCart(item.id)}
                            className="p-1.5 text-text-muted hover:text-cta rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-text-muted text-xs">Giỏ hàng trống! Hãy chọn sản phẩm.</div>
                )}

                {cart.length > 0 && (
                  <div className="border-t border-border-dark/60 pt-3 flex flex-col gap-4">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-text-muted font-semibold">Tổng số tiền cần trả:</span>
                      <span className="text-lg font-bold text-cta">
                        {cart.reduce((sum, item) => sum + item.price, 0).toLocaleString()} ₫
                      </span>
                    </div>

                    <button
                      onClick={handleCheckout}
                      className="w-full py-3 rounded-xl font-heading text-sm uppercase block-btn-primary cursor-pointer text-center"
                    >
                      XÁC NHẬN THANH TOÁN
                    </button>
                  </div>
                )}
              </>
            )}

            {checkoutStatus === "loading" && (
              <div className="py-12 flex flex-col items-center justify-center gap-4 text-center">
                <div className="w-10 h-10 border-4 border-primary border-t-cta rounded-full animate-spin" />
                <div className="flex flex-col gap-1">
                  <span className="font-bold text-sm text-white">Đang xử lý giao dịch an toàn...</span>
                  <span className="text-[10px] text-text-muted">Vui lòng không tắt hộp thoại này.</span>
                </div>
              </div>
            )}

            {checkoutStatus === "success" && (
              <div className="py-6 flex flex-col items-center justify-center gap-4 text-center">
                <div className="w-12 h-12 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center text-green-400">
                  <Check className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-1">
                  <h4 className="font-heading text-sm text-white">THANH TOÁN THÀNH CÔNG!</h4>
                  <p className="text-xs text-text-muted max-w-[280px] leading-relaxed mt-1">
                    Đơn hàng của bạn đã hoàn tất. Bạn có thể truy cập mục **Thông báo** để lấy link tải xuống file tài nguyên số ngay lập tức!
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowCartModal(false);
                    setCheckoutStatus("idle");
                  }}
                  className="mt-2 px-5 py-2.5 rounded-xl font-heading text-xs uppercase block-btn-primary cursor-pointer"
                >
                  Xác nhận
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-bg-card/90 backdrop-blur border-t border-border-dark flex justify-around py-3 sm:hidden px-4">
        <button onClick={() => { setCurrentTab("feed"); setPosts(dbConnected ? posts : FALLBACK_POSTS); }} className={cn("p-1.5", currentTab === "feed" ? "text-primary" : "text-text-muted")}>
          <Home className="w-5 h-5" />
        </button>
        <button onClick={() => setCurrentTab("notifications")} className={cn("p-1.5 relative", currentTab === "notifications" ? "text-primary" : "text-text-muted")}>
          <Bell className="w-5 h-5" />
          <span className="absolute top-0 right-0 bg-cta text-white text-[8px] px-1 rounded-full font-bold">3</span>
        </button>
        <button onClick={() => setCurrentTab("messages")} className={cn("p-1.5", currentTab === "messages" ? "text-primary" : "text-text-muted")}>
          <Mail className="w-5 h-5" />
        </button>
        <button onClick={() => setCurrentTab("marketplace")} className={cn("p-1.5", currentTab === "marketplace" ? "text-primary" : "text-text-muted")}>
          <ShoppingBag className="w-5 h-5" />
        </button>
        <button onClick={() => setCurrentTab("profile")} className={cn("p-1.5", currentTab === "profile" ? "text-primary" : "text-text-muted")}>
          <UserIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
