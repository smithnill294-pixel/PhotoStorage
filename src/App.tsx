import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, Image, Video, X, Trash2, Download,
  Camera, Play, Grid, Heart, Share2, Eye,
  ChevronLeft, ChevronRight, Plus, FolderOpen,
  Sparkles, Clock, Search
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

// Types
interface MediaItem {
  id: string;
  type: 'photo' | 'video';
  src: string;
  thumbnail: string;
  title: string;
  date: string;
  likes: number;
  liked: boolean;
  width?: number;
  height?: number;
}

// Storage helpers
const STORAGE_KEY = 'sharesnap_media';

function loadMedia(): MediaItem[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveMedia(items: MediaItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.warn('Storage full, unable to save media');
  }
}

// Sample media for demo
const sampleMedia: MediaItem[] = [
  {
    id: uuidv4(),
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400',
    title: 'Mountain Landscape',
    date: '2024-12-15',
    likes: 24,
    liked: false,
  },
  {
    id: uuidv4(),
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400',
    title: 'Starry Night Mountains',
    date: '2024-12-10',
    likes: 42,
    liked: true,
  },
  {
    id: uuidv4(),
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400',
    title: 'Misty Forest',
    date: '2024-11-28',
    likes: 18,
    liked: false,
  },
  {
    id: uuidv4(),
    type: 'video',
    src: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=400',
    title: 'Nature Video',
    date: '2024-12-20',
    likes: 31,
    liked: false,
  },
  {
    id: uuidv4(),
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400',
    title: 'Lake Sunset',
    date: '2024-12-01',
    likes: 56,
    liked: true,
  },
  {
    id: uuidv4(),
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=400',
    title: 'Green Valley',
    date: '2024-11-15',
    likes: 33,
    liked: false,
  },
  {
    id: uuidv4(),
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=400',
    title: 'Waterfall Paradise',
    date: '2024-12-05',
    likes: 47,
    liked: false,
  },
  {
    id: uuidv4(),
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
    thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400',
    title: 'Tropical Beach',
    date: '2024-12-18',
    likes: 62,
    liked: true,
  },
];

export default function App() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load media on mount
  useEffect(() => {
    const stored = loadMedia();
    if (stored.length > 0) {
      setMedia(stored);
    } else {
      setMedia(sampleMedia);
      saveMedia(sampleMedia);
    }
  }, []);

  // Save media when it changes
  useEffect(() => {
    if (media.length > 0) {
      saveMedia(media);
    }
  }, [media]);

  // Filter media
  const filteredMedia = media.filter((item) => {
    const matchesFilter = filter === 'all' || item.type === filter;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Handle file upload
  const handleFiles = useCallback((files: FileList) => {
    const newItems: MediaItem[] = [];
    
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) return;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target?.result as string;
        const item: MediaItem = {
          id: uuidv4(),
          type: file.type.startsWith('image/') ? 'photo' : 'video',
          src,
          thumbnail: file.type.startsWith('image/') ? src : '',
          title: file.name.replace(/\.[^/.]+$/, ''),
          date: new Date().toISOString().split('T')[0],
          likes: 0,
          liked: false,
        };
        newItems.push(item);
        setMedia((prev) => [item, ...prev]);
      };
      reader.readAsDataURL(file);
    });

    setShowUpload(false);
  }, []);

  // Toggle like
  const toggleLike = (id: string) => {
    setMedia((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, liked: !item.liked, likes: item.liked ? item.likes - 1 : item.likes + 1 }
          : item
      )
    );
  };

  // Delete media
  const deleteMedia = (id: string) => {
    setMedia((prev) => prev.filter((item) => item.id !== id));
    if (lightboxIndex !== null) {
      setLightboxIndex(null);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft' && lightboxIndex > 0) setLightboxIndex(lightboxIndex - 1);
      if (e.key === 'ArrowRight' && lightboxIndex < filteredMedia.length - 1) setLightboxIndex(lightboxIndex + 1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredMedia.length]);

  const photoCount = media.filter((m) => m.type === 'photo').length;
  const videoCount = media.filter((m) => m.type === 'video').length;

  return (
    <div
      className="min-h-screen bg-[#0f0f1a] text-white"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag overlay */}
      <AnimatePresence>
        {isDragOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-indigo-900/80 backdrop-blur-sm flex items-center justify-center"
          >
            <div className="text-center">
              <Upload className="w-20 h-20 mx-auto mb-4 text-indigo-300 animate-bounce" />
              <p className="text-2xl font-bold text-white">Drop your files here</p>
              <p className="text-indigo-200 mt-2">Photos and videos supported</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0f0f1a]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Camera className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                  ShareSnap
                </h1>
                <p className="text-xs text-gray-400 hidden sm:block">Your memories, beautifully shared</p>
              </div>
            </div>

            {/* Search */}
            <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search your media..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                />
              </div>
            </div>

            {/* Upload button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowUpload(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-indigo-500/25 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Upload</span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/20 to-transparent" />
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute top-40 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span className="text-sm text-amber-400 font-medium">Your Personal Gallery</span>
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4">
              <span className="bg-gradient-to-r from-white via-indigo-200 to-purple-200 bg-clip-text text-transparent">
                Share Your Moments
              </span>
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
              Upload, organize, and share your favorite photos and videos in a beautiful gallery.
              Drag & drop or click upload to get started.
            </p>
            
            {/* Stats */}
            <div className="flex items-center justify-center gap-8">
              <div className="flex items-center gap-2">
                <Image className="w-5 h-5 text-indigo-400" />
                <span className="text-2xl font-bold">{photoCount}</span>
                <span className="text-gray-400 text-sm">Photos</span>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="flex items-center gap-2">
                <Video className="w-5 h-5 text-purple-400" />
                <span className="text-2xl font-bold">{videoCount}</span>
                <span className="text-gray-400 text-sm">Videos</span>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-pink-400" />
                <span className="text-2xl font-bold">{media.reduce((acc, m) => acc + m.likes, 0)}</span>
                <span className="text-gray-400 text-sm">Likes</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-white/5 rounded-xl p-1 border border-white/5">
            {[
              { key: 'all' as const, label: 'All', icon: Grid, count: media.length },
              { key: 'photo' as const, label: 'Photos', icon: Image, count: photoCount },
              { key: 'video' as const, label: 'Videos', icon: Video, count: videoCount },
            ].map(({ key, label, icon: Icon, count }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === key
                    ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  filter === key ? 'bg-white/20' : 'bg-white/5'
                }`}>{count}</span>
              </button>
            ))}
          </div>

          {/* Mobile search */}
          <div className="relative md:hidden flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {filteredMedia.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <FolderOpen className="w-16 h-16 mx-auto text-gray-600 mb-4" />
            <h3 className="text-xl font-medium text-gray-400 mb-2">
              {searchQuery ? 'No results found' : 'No media yet'}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchQuery ? 'Try a different search term' : 'Upload some photos or videos to get started'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => setShowUpload(true)}
                className="px-6 py-3 bg-indigo-500 rounded-xl font-medium hover:bg-indigo-600 transition-colors"
              >
                Upload Media
              </button>
            )}
          </motion.div>
        ) : (
          <div className="masonry-grid">
            {filteredMedia.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
                className="masonry-item"
              >
                <MediaCard
                  item={item}
                  onClick={() => setLightboxIndex(index)}
                  onLike={() => toggleLike(item.id)}
                  onDelete={() => deleteMedia(item.id)}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <UploadModal
            onClose={() => setShowUpload(false)}
            onUpload={handleFiles}
          />
        )}
      </AnimatePresence>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox
            items={filteredMedia}
            currentIndex={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            onPrev={() => setLightboxIndex(Math.max(0, lightboxIndex - 1))}
            onNext={() => setLightboxIndex(Math.min(filteredMedia.length - 1, lightboxIndex + 1))}
            onLike={() => toggleLike(filteredMedia[lightboxIndex].id)}
            onDelete={() => deleteMedia(filteredMedia[lightboxIndex].id)}
          />
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Camera className="w-4 h-4 text-indigo-400" />
            <span className="text-sm font-medium text-gray-400">ShareSnap</span>
          </div>
          <p className="text-xs text-gray-500">Your memories, beautifully shared. All data stored locally in your browser.</p>
        </div>
      </footer>
    </div>
  );
}

// Media Card Component
function MediaCard({ item, onClick, onLike, onDelete }: {
  item: MediaItem;
  onClick: () => void;
  onLike: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group relative rounded-2xl overflow-hidden bg-white/5 border border-white/5 cursor-pointer"
    >
      {/* Image/Video Thumbnail */}
      <div className="relative overflow-hidden" onClick={onClick}>
        {item.type === 'photo' ? (
          <img
            src={item.thumbnail || item.src}
            alt={item.title}
            className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="relative">
            {item.thumbnail ? (
              <img
                src={item.thumbnail}
                alt={item.title}
                className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <div className="w-full aspect-video bg-gradient-to-br from-indigo-900/50 to-purple-900/50 flex items-center justify-center">
                <Video className="w-12 h-12 text-white/50" />
              </div>
            )}
            {/* Play button overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-indigo-500/90 backdrop-blur-sm flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                <Play className="w-6 h-6 text-white ml-1" fill="white" />
              </div>
            </div>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Card Info */}
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-white truncate">{item.title}</h3>
            <div className="flex items-center gap-2 mt-1">
              <Clock className="w-3 h-3 text-gray-500" />
              <span className="text-xs text-gray-400">{item.date}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                item.type === 'photo' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-purple-500/20 text-purple-300'
              }`}>
                {item.type === 'photo' ? 'Photo' : 'Video'}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 mt-3 pt-3 border-t border-white/5">
          <button
            onClick={(e) => { e.stopPropagation(); onLike(); }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-all ${
              item.liked ? 'text-pink-400 bg-pink-500/10' : 'text-gray-400 hover:text-pink-400 hover:bg-pink-500/10'
            }`}
          >
            <Heart className="w-3.5 h-3.5" fill={item.liked ? 'currentColor' : 'none'} />
            <span>{item.likes}</span>
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onClick(); }}
            className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-gray-400 hover:text-white hover:bg-white/5 transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View</span>
          </button>
          <div className="flex-1" />
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// Upload Modal Component
function UploadModal({ onClose, onUpload }: {
  onClose: () => void;
  onUpload: (files: FileList) => void;
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files.length > 0) {
      onUpload(e.dataTransfer.files);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-lg bg-[#1e1e2e] rounded-2xl border border-white/10 p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">Upload Media</h3>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${
            isDragOver
              ? 'border-indigo-500 bg-indigo-500/10'
              : 'border-white/20 hover:border-indigo-500/50 hover:bg-white/5'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={(e) => e.target.files && onUpload(e.target.files)}
            className="hidden"
          />
          <div className="flex flex-col items-center">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all ${
              isDragOver ? 'bg-indigo-500/20' : 'bg-white/5'
            }`}>
              <Upload className={`w-8 h-8 ${isDragOver ? 'text-indigo-400' : 'text-gray-400'}`} />
            </div>
            <p className="text-lg font-medium mb-1">
              {isDragOver ? 'Drop files here' : 'Drag & drop files here'}
            </p>
            <p className="text-sm text-gray-400 mb-4">or click to browse</p>
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <Image className="w-3 h-3" /> JPG, PNG, GIF, WebP
              </span>
              <span className="flex items-center gap-1">
                <Video className="w-3 h-3" /> MP4, WebM, MOV
              </span>
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-4 text-center">
          Files are stored locally in your browser. Large files may be limited by browser storage.
        </p>
      </motion.div>
    </motion.div>
  );
}

// Lightbox Component
function Lightbox({ items, currentIndex, onClose, onPrev, onNext, onLike, onDelete }: {
  items: MediaItem[];
  currentIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onLike: () => void;
  onDelete: () => void;
}) {
  const item = items[currentIndex];
  if (!item) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center"
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Navigation */}
      {currentIndex > 0 && (
        <button
          onClick={onPrev}
          className="absolute left-4 z-10 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}
      {currentIndex < items.length - 1 && (
        <button
          onClick={onNext}
          className="absolute right-4 z-10 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Content */}
      <div className="max-w-5xl max-h-[85vh] w-full px-16 flex flex-col items-center">
        <motion.div
          key={item.id}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full flex items-center justify-center"
        >
          {item.type === 'photo' ? (
            <img
              src={item.src}
              alt={item.title}
              className="max-h-[70vh] w-auto max-w-full object-contain rounded-lg"
            />
          ) : (
            <video
              src={item.src}
              controls
              autoPlay
              className="max-h-[70vh] w-auto max-w-full rounded-lg"
            >
              Your browser does not support video playback.
            </video>
          )}
        </motion.div>

        {/* Info bar */}
        <div className="w-full mt-4 flex items-center justify-between px-2">
          <div>
            <h3 className="text-lg font-medium">{item.title}</h3>
            <div className="flex items-center gap-3 text-sm text-gray-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {item.date}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                item.type === 'photo' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-purple-500/20 text-purple-300'
              }`}>
                {item.type === 'photo' ? 'Photo' : 'Video'}
              </span>
              <span className="text-gray-500">
                {currentIndex + 1} / {items.length}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onLike}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-all ${
                item.liked
                  ? 'text-pink-400 bg-pink-500/10'
                  : 'text-gray-400 hover:text-pink-400 hover:bg-pink-500/10'
              }`}
            >
              <Heart className="w-4 h-4" fill={item.liked ? 'currentColor' : 'none'} />
              {item.likes}
            </button>
            <button
              onClick={() => {
                const a = document.createElement('a');
                a.href = item.src;
                a.download = item.title;
                a.click();
              }}
              className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={onDelete}
              className="p-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
