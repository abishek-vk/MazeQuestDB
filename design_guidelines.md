# Maze Game - Design Guidelines

## Design Approach

**Selected Approach:** Reference-Based with Gaming UI Inspiration

Drawing from modern puzzle games (like NYT Games, Chess.com) for clean, focused gameplay interfaces, combined with Linear's data presentation for leaderboards. The design emphasizes immediate engagement with the game while maintaining professional data visualization for competitive elements.

**Key Design Principles:**
- Gameplay-first: Maze takes center stage with minimal distractions
- Clear visual hierarchy separating active gameplay from meta-information
- Instant recognition of game state (playing, won, selecting difficulty)
- Competitive energy through leaderboard presentation

---

## Core Design Elements

### A. Typography

**Font Families:**
- Primary: Inter (via Google Fonts) - game interface, buttons, labels
- Display: Space Mono (via Google Fonts) - timer, scores, leaderboard numbers

**Hierarchy:**
- Page Title: text-4xl, font-bold
- Section Headers: text-2xl, font-semibold
- Game Stats (Timer, Moves): text-xl, font-mono (Space Mono)
- Leaderboard Entries: text-base, mixed weights
- Button Text: text-sm, font-medium, uppercase tracking-wide
- Helper Text: text-sm, regular weight

---

### B. Layout System

**Spacing Primitives:** Tailwind units of 3, 4, 6, 8, 12

**Grid Structure:**
- Desktop: Two-column layout (maze: 60%, leaderboard/controls: 40%)
- Tablet: Stacked layout with game on top
- Mobile: Single column, full-width maze

**Container Strategy:**
- Main game container: max-w-7xl, centered
- Maze viewport: Aspect ratio preserved, centered within available space
- Leaderboard: Fixed width on desktop (w-96), full-width on mobile

**Vertical Rhythm:**
- Section spacing: py-8 (mobile), py-12 (desktop)
- Component internal padding: p-4 to p-6
- Gap between grid items: gap-6 to gap-8

---

### C. Component Library

**Game Interface:**

*Maze Canvas*
- Border treatment with rounded corners (rounded-lg)
- Cell-based grid rendering with clear walls and paths
- Visual distinction for: start position, end position, current player position, visited paths
- Responsive sizing: maintains aspect ratio, scales to viewport
- Shadow treatment for depth (shadow-xl)

*Control Panel*
- Difficulty selector: Three prominent buttons (Easy/Medium/Hard)
- Button group with equal widths, rounded-lg, shadow-sm
- Active difficulty highlighted with stronger visual weight
- New Game button: Large, prominent, full-width below difficulty
- Timer display: Large monospace numbers, positioned above maze
- Move counter: Secondary stat display below timer

*Player Input Modal*
- Centered overlay with backdrop blur
- Rounded card (rounded-2xl) with generous padding (p-8)
- Input field: Large text-lg, rounded-lg, full-width
- Submit button: Primary action, full-width at bottom
- Celebration message: Congratulations text with completion stats

**Leaderboard Section:**

*Header*
- "Top Players" title with icon (trophy from Heroicons)
- Difficulty filter tabs if applicable
- Clear visual separation from game area

*Leaderboard Table*
- Rank column: Bold, monospace numbers with medals for top 3 (🥇🥈🥉 as text)
- Player name: Left-aligned, truncate overflow
- Time: Right-aligned, monospace, mm:ss format
- Difficulty badge: Small pill-shaped indicators
- Alternating row backgrounds for readability
- Top 3 entries with enhanced visual treatment
- Smooth hover states on rows
- Fixed header when scrolling

*Entry Cards (Mobile)*
- Card-based layout replacing table
- Rank badge in corner
- Player name prominent
- Stats displayed in row below name
- Spacing: space-y-3 between cards

**Navigation & Header:**

*Top Bar*
- Application title/logo: Left-aligned
- Quick stats or user info: Right-aligned
- Minimal height to maximize game space
- Sticky positioning on scroll

**State Screens:**

*Welcome/Start Screen*
- Centered content with game preview or illustration
- Difficulty selection as primary action
- Brief instructions (collapsible)
- "Start Playing" primary CTA

*Win Screen*
- Celebration animation trigger point
- Large completion message
- Stats summary (time, moves, difficulty)
- Name input for leaderboard
- "Play Again" and "View Leaderboard" actions

---

### D. Interactive Elements

**Buttons:**
- Primary: Substantial padding (px-6 py-3), rounded-lg, font-medium
- Secondary: Similar sizing with outline treatment
- Difficulty toggles: px-8 py-4, equal widths in group
- Icon buttons: Square aspect ratio, p-3, rounded-lg
- Hover: Subtle scale transform (scale-105), smooth transition
- Active states: Slight scale down (scale-95)

**Input Fields:**
- Standard height: h-12
- Padding: px-4
- Border: rounded-lg, 2px border
- Focus: Ring treatment (ring-2, ring-offset-2)

**Keyboard Controls Indicator:**
- Floating card showing arrow keys
- Positioned bottom-left of game area
- Compact, semi-transparent background
- Icons from Heroicons (arrow icons)

**Game Controls:**
- Pause/Resume button: Top-right of maze
- Reset button: Clear "X" icon
- Settings: Gear icon for options

---

### E. Icons

**Icon Library:** Heroicons (via CDN)

**Usage:**
- Trophy: Leaderboard header
- Clock: Timer display
- Arrows: Keyboard controls
- Play/Pause: Game state controls
- Star: Difficulty indicators
- Check: Completion markers
- User: Player profile/name input

---

## Responsive Behavior

**Breakpoints:**
- Mobile (base): Single column, full-width maze, leaderboard below
- Tablet (md: 768px): Stacked with optimized proportions
- Desktop (lg: 1024px): Side-by-side layout activated

**Maze Scaling:**
- Maintains playability at all sizes
- Minimum cell size: 20px (mobile)
- Maximum maze width: 600px (desktop)
- Touch-friendly controls on mobile (swipe gestures)

**Leaderboard Adaptation:**
- Table view on desktop (lg and above)
- Card view on mobile and tablet
- Scrollable with max-height on desktop (max-h-[600px])

---

## Animation & Feedback

**Use Sparingly:**
- Win celebration: Single burst animation or confetti effect
- Leaderboard updates: Smooth entry animation for new scores
- Button interactions: Scale transforms only (no elaborate effects)
- Modal appearances: Simple fade and scale-in
- Player movement: Instant position updates (no sliding animations)

**Transitions:**
- Standard duration: 150ms to 200ms
- Easing: ease-in-out for most interactions
- No page-wide scroll animations

---

## Accessibility

- Keyboard navigation: Full game playable with arrow keys
- Focus indicators: Clear ring treatment on all interactive elements
- ARIA labels: Proper roles for game state, leaderboard table
- Color contrast: Ensure readability independent of color scheme (applied later)
- Screen reader announcements: Game state changes, timer updates
- Semantic HTML: Proper heading hierarchy, table structure

---

## Images

**No hero image required** - This is a game application focused on functionality.

**Optional Decorative Elements:**
- Small icon or logo in header (can be text-based initially)
- Trophy/medal illustrations for top leaderboard positions (can use emoji initially)
- Background pattern or texture (subtle, non-distracting) if desired

Focus remains on the maze visualization and leaderboard data presentation.