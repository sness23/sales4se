# Plan: Video Thumbnails and Previews

## Overview
Add thumbnail images to the video list view to improve browsing experience. Need to balance visual appeal with resource usage.

## Current State
- List view shows placeholder icons (📺 for YouTube, ▶ for files)
- No preview images
- No way to see video content before clicking

## YouTube Thumbnail Options

### Option 1: Static YouTube Thumbnails (RECOMMENDED ✓)
**Description**: Use YouTube's built-in thumbnail URLs

**Pros**:
- Zero resource usage - just images
- No API calls needed
- Fast loading
- Reliable

**Cons**:
- Static only, no animation
- Quality depends on what uploader set

**Implementation**:
```typescript
// YouTube provides thumbnails at predictable URLs:
const videoId = extractVideoId(url);

// Available qualities:
// default.jpg      - 120x90
// mqdefault.jpg    - 320x180  (medium quality)
// hqdefault.jpg    - 480x360  (high quality)
// sddefault.jpg    - 640x480  (standard definition)
// maxresdefault.jpg - 1920x1080 (max, not always available)

const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
```

**Resource Usage**: Very low (just image downloads)

**Recommendation**: Use `hqdefault.jpg` (480x360) as default, with fallback to `mqdefault.jpg`

---

### Option 2: YouTube oEmbed API
**Description**: Use official YouTube API to get metadata including thumbnails

**Pros**:
- Official API
- Returns multiple thumbnail sizes
- Can get additional metadata (duration, views, etc.)

**Cons**:
- API call required
- Adds latency
- Rate limits possible

**Implementation**:
```typescript
// GET https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=VIDEO_ID&format=json
// Returns:
{
  "thumbnail_url": "https://i.ytimg.com/vi/VIDEO_ID/hqdefault.jpg",
  "thumbnail_width": 480,
  "thumbnail_height": 360,
  "title": "Video Title"
}
```

**Resource Usage**: Low (one API call per video on load)

---

### Option 3: Embed Iframes in List (NOT RECOMMENDED ❌)
**Description**: Embed actual YouTube players in grid

**Pros**:
- Can show video preview
- Users can play inline

**Cons**:
- VERY resource intensive (dozens of iframes)
- Slow page load
- High memory usage
- Poor user experience

**Resource Usage**: EXTREMELY HIGH - would load 40+ YouTube players

**Recommendation**: DO NOT USE

---

### Option 4: Lazy-Loaded Hover Previews (ADVANCED)
**Description**: Show static thumbnail by default, load iframe preview on hover

**Pros**:
- Best of both worlds
- Only loads previews when user is interested
- Animated preview

**Cons**:
- More complex
- Still resource intensive if user hovers many videos
- Delay before preview shows

**Implementation**:
```typescript
// Show static thumbnail initially
// On hover, replace with iframe with:
// - autoplay=1
// - mute=1
// - controls=0
// - loop=1
```

**Resource Usage**: Medium (only loads previews on demand)

---

## Local Video Thumbnail Options

### Option 1: Video Poster Attribute (SIMPLE ✓)
**Description**: Extract frame from video using canvas or use poster attribute

**Pros**:
- Native browser feature
- Can specify custom poster image

**Cons**:
- Need to generate/provide poster images
- Requires server-side processing or pre-generated images

**Implementation**:
```typescript
<video poster="/vault/assets/thumbnails/video-name.jpg">
```

---

### Option 2: First Frame Capture (CLIENT-SIDE)
**Description**: Load video element off-screen, capture first frame to canvas

**Pros**:
- No pre-processing needed
- Automatic

**Cons**:
- Loads all videos temporarily (resource intensive)
- Slow on page load

**Resource Usage**: HIGH (loads every video briefly)

---

### Option 3: Server-Generated Thumbnails (ROBUST ✓)
**Description**: Generate thumbnails on server when videos are uploaded/scanned

**Pros**:
- Fast client loading
- Can choose best frame
- Low client resource usage

**Cons**:
- Requires server-side video processing
- Need to implement thumbnail generation
- Storage for thumbnail files

**Tools**:
- ffmpeg: `ffmpeg -i video.mp4 -ss 00:00:01 -vframes 1 thumbnail.jpg`
- Node.js libraries: fluent-ffmpeg, video-thumbnail-generator

**Resource Usage**: Low client-side (just image loads)

---

## Recommended Implementation Plan

### Phase 1: YouTube Thumbnails (Quick Win)
1. Add thumbnail URL generator for YouTube videos
2. Update list view to show `<img>` with YouTube thumbnail
3. Add loading states and error handling
4. Use `hqdefault.jpg` with fallback to `mqdefault.jpg`

**Effort**: 30 minutes
**Resource Impact**: Minimal

### Phase 2: Local Video Poster Images
1. Create thumbnails directory: `/vault/assets/thumbnails/`
2. Generate thumbnails for existing videos using ffmpeg
3. Add API endpoint to serve thumbnails
4. Update list view to show local video thumbnails

**Effort**: 2-3 hours (including thumbnail generation)
**Resource Impact**: Low (just serving images)

### Phase 3: Automatic Thumbnail Generation (Optional)
1. Add server-side thumbnail generation when new videos detected
2. Cache thumbnails
3. Serve via API

**Effort**: 4-6 hours
**Resource Impact**: Low (one-time processing per video)

### Phase 4: Hover Previews (Future Enhancement)
1. Implement lazy iframe loading on hover
2. Add delay before loading (500ms)
3. Unload when hover ends

**Effort**: 3-4 hours
**Resource Impact**: Medium (on-demand)

---

## Implementation Details

### YouTube Thumbnail Component
```typescript
interface YouTubeThumbnailProps {
  videoId: string;
  alt: string;
}

function YouTubeThumbnail({ videoId, alt }: YouTubeThumbnailProps) {
  const [imgSrc, setImgSrc] = useState(
    `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
  );

  const handleError = () => {
    // Fallback to medium quality if high quality fails
    setImgSrc(`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`);
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      onError={handleError}
      className="w-full h-full object-cover"
    />
  );
}
```

### Extract YouTube Video ID
```typescript
function extractYouTubeId(url: string): string | null {
  try {
    const urlObj = new URL(url);

    // youtube.com/watch?v=ID
    if (urlObj.hostname.includes('youtube.com')) {
      return urlObj.searchParams.get('v');
    }

    // youtu.be/ID
    if (urlObj.hostname.includes('youtu.be')) {
      return urlObj.pathname.slice(1);
    }

    return null;
  } catch {
    return null;
  }
}
```

### Local Video Thumbnail via ffmpeg
```bash
# Generate thumbnail from video at 1 second mark
ffmpeg -i /path/to/video.mp4 -ss 00:00:01 -vframes 1 -q:v 2 thumbnail.jpg

# Batch generate for all videos
for video in ~/vid/*.mp4; do
  base=$(basename "$video" .mp4)
  ffmpeg -i "$video" -ss 00:00:01 -vframes 1 -q:v 2 "vault/assets/thumbnails/${base}.jpg"
done
```

### Server API Endpoint for Thumbnails
```typescript
// In src/api.ts
app.get("/api/video-thumbnail/:filename", (req: Request, res: Response) => {
  const filename = req.params.filename;
  const thumbnailPath = path.join(
    __dirname,
    '../vault/assets/thumbnails',
    `${filename}.jpg`
  );

  if (fs.existsSync(thumbnailPath)) {
    res.sendFile(thumbnailPath);
  } else {
    res.status(404).json({ error: 'Thumbnail not found' });
  }
});
```

---

## Resource Usage Comparison

| Approach | Memory | Network | CPU | Load Time |
|----------|--------|---------|-----|-----------|
| Static Thumbnails | Very Low | Low (images only) | None | Fast |
| oEmbed API | Very Low | Medium (API + images) | None | Medium |
| Grid Iframes | VERY HIGH | VERY HIGH | HIGH | VERY SLOW |
| Hover Previews | Medium | Medium | Medium | Fast initial |
| Generated Thumbs | Very Low | Low | None client | Fast |

---

## Decision Matrix

**For Immediate Implementation (This Session)**:
- ✅ YouTube static thumbnails (Phase 1)
- ✅ Simple, fast, low resource usage
- ✅ Huge UX improvement for minimal effort

**For Later**:
- Local video thumbnails (Phase 2-3)
- Hover previews if desired (Phase 4)

---

## Next Steps

1. Implement YouTube thumbnail extraction in VideoPlayer
2. Update list view to show thumbnails instead of icons
3. Add loading states and error handling
4. Test with existing YouTube video
5. (Optional) Generate thumbnails for local videos
