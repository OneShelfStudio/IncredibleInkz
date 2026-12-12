'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Search,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { GalleryPost, STUDIO_INFO, TATTOO_STYLES } from '@/data/studioData';
import { INSTAGRAM_GALLERY_SEED } from '@/data/instagramGallery';
import { InstagramIcon } from '@/components/icons/InstagramIcon';

interface PortfolioGridProps {
  onSelectForBooking?: (style: string, idea: string) => void;
}

function formatPostDate(dateStr: string): string {
  if (!dateStr) return 'Recent';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function PortfolioGrid({ onSelectForBooking }: PortfolioGridProps) {
  const [posts, setPosts] = useState<GalleryPost[]>(INSTAGRAM_GALLERY_SEED);
  const [selectedStyle, setSelectedStyle] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePost, setActivePost] = useState<GalleryPost | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch('/api/gallery')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.posts) && data.posts.length > 0) {
          setPosts(data.posts);
        }
      })
      .catch(() => {});
  }, []);

  const styles = ['All', ...TATTOO_STYLES];

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = posts.filter((post) => {
      const styleMatch = selectedStyle === 'All' || post.style === selectedStyle;
      const textMatch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.caption.toLowerCase().includes(q) ||
        post.placement.toLowerCase().includes(q) ||
        post.postedAt.toLowerCase().includes(q);
      return styleMatch && textMatch;
    });

    return [...list].sort((a, b) => {
      const tA = new Date(a.postedAt).getTime() || 0;
      const tB = new Date(b.postedAt).getTime() || 0;
      return sortOrder === 'newest' ? tB - tA : tA - tB;
    });
  }, [posts, selectedStyle, sortOrder, searchQuery]);

  const scrollCarousel = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(320, el.clientWidth * 0.8);
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const handleBookSimilar = (post: GalleryPost) => {
    setActivePost(null);
    if (onSelectForBooking) {
      onSelectForBooking(post.style, `Inspired by "${post.title}" (${formatPostDate(post.postedAt)}): `);
    }
    const el = document.getElementById('booking');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="portfolio" className="py-16 bg-neutral-950 text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-xs font-mono font-bold uppercase tracking-widest mb-1.5">
              <InstagramIcon className="w-4 h-4" />
              <span>@{STUDIO_INFO.instagramHandle} Recent Work ({filteredPosts.length})</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight">
              Studio <span className="text-amber-300 italic font-normal">Gallery</span>
            </h2>
            <p className="text-neutral-400 text-sm mt-1 max-w-xl">
              Swipe or use the arrows to browse recent tattoos with post dates. Tap any photo for details.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              aria-label="Previous photos"
              className="p-2.5 rounded-sm bg-neutral-900 border border-white/15 hover:border-amber-400 text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              aria-label="Next photos"
              className="p-2.5 rounded-sm bg-neutral-900 border border-white/15 hover:border-amber-400 text-white transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <a
              href={STUDIO_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-white/15 bg-neutral-900 hover:border-amber-400/50 text-xs font-bold uppercase tracking-wider text-neutral-200 transition-colors"
            >
              <InstagramIcon className="w-4 h-4 text-amber-300" />
              Instagram
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Compact Controls */}
        <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center mb-5">
          <div className="flex flex-wrap gap-1.5">
            {styles.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setSelectedStyle(style)}
                className={`px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                  selectedStyle === style
                    ? 'bg-amber-400 text-neutral-950'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/10'
                }`}
              >
                {style}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-52">
              <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pieces or dates..."
                className="w-full pl-8 pr-3 py-1.5 bg-neutral-900 border border-white/10 rounded-sm text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
              />
            </div>
            <select
              aria-label="Sort gallery by date"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
              className="bg-neutral-900 border border-white/15 rounded-sm px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none focus:border-amber-400"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>
          </div>
        </div>

        {/* Horizontal Carousel */}
        {filteredPosts.length === 0 ? (
          <div className="py-12 text-center border border-white/10 rounded-sm bg-neutral-900/40">
            <p className="text-neutral-400 text-sm">No gallery pieces match that filter.</p>
          </div>
        ) : (
          <div
            ref={trackRef}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 scroll-smooth"
            style={{ scrollbarWidth: 'thin' }}
          >
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                onClick={() => setActivePost(post)}
                className="snap-start shrink-0 w-[78%] sm:w-[46%] lg:w-[31.5%] group relative rounded-sm overflow-hidden bg-neutral-900 border border-white/10 cursor-pointer hover:border-amber-400/50 transition-all"
              >
                <div className="relative h-72 w-full overflow-hidden bg-neutral-950">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/25 to-transparent" />

                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-neutral-950/85 border border-white/15 text-[11px] font-mono text-amber-300 flex items-center gap-1.5">
                    <Calendar className="w-3 h-3" />
                    {formatPostDate(post.postedAt)}
                  </div>

                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-sm bg-amber-400 text-neutral-950 text-[10px] font-black uppercase tracking-wider">
                    {post.style}
                  </div>
                </div>

                <div className="p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm text-white group-hover:text-amber-300 transition-colors truncate">
                      {post.title}
                    </h3>
                    <ArrowUpRight className="w-4 h-4 text-neutral-500 group-hover:text-amber-300 shrink-0" />
                  </div>
                  <p className="text-xs text-neutral-400 line-clamp-1">{post.caption}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActivePost(null)}
        >
          <div
            className="bg-neutral-900 border border-white/15 rounded-sm max-w-3xl w-full overflow-hidden grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-80 md:h-auto bg-neutral-950">
              <img
                src={activePost.imageUrl}
                alt={activePost.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-1 rounded-sm bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-mono">
                    {formatPostDate(activePost.postedAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActivePost(null)}
                    aria-label="Close modal"
                    className="p-1.5 rounded-sm bg-neutral-800 text-neutral-300 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-2xl font-serif font-bold text-white mb-2">
                  {activePost.title}
                </h3>
                <p className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-4">
                  Style: {activePost.style} / Placement: {activePost.placement}
                </p>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  {activePost.caption}
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => handleBookSimilar(activePost)}
                  className="w-full py-3 rounded-sm bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-black uppercase tracking-wider transition-colors"
                >
                  Request a Similar Piece
                </button>
                {activePost.instagramUrl && (
                  <a
                    href={activePost.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-sm border border-white/15 bg-neutral-950 hover:border-amber-400/50 text-neutral-200 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <InstagramIcon className="w-3.5 h-3.5" />
                    Open Original Post
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
