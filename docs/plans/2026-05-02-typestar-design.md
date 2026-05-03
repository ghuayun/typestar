# TypeStar — Design Document

A medieval-themed typing game for Justin (age 9) to train typing skills while earning stars redeemable for real cash rewards from Dad.

## Core Concept

Justin plays as a young knight defending the kingdom by typing words to defeat approaching enemies. The game combines typing practice with engaging boss battles across 5 progressively harder worlds.

## Game Structure

### 5 Worlds, 10 Levels Each (50 levels total)

| World | Setting | Word Difficulty | Boss |
|-------|---------|----------------|------|
| 1. Village Training | Practice grounds | 3-4 letter words | The Wolf |
| 2. Dark Forest | Spooky woods | 4-5 letter words | The Troll |
| 3. Mountain Pass | Snowy peaks | 5-6 letter words, short phrases | The Griffin |
| 4. Shadow Castle | Haunted fortress | Full sentences | The Sorcerer |
| 5. Dragon's Lair | Volcanic realm | Paragraphs + speed challenge | The Dragon King |

### Level Mechanics

**Regular levels (1-9 in each world):**
- Enemies (goblins, skeletons, bats, etc.) march toward Justin's knight from the right side of the screen.
- Each enemy displays a word or phrase.
- Justin types the word correctly to strike and defeat the enemy.
- If an enemy reaches the knight, he takes damage (3 hits = level failed, retry).
- Enemies spawn faster and with harder words as levels progress.

**Boss battles (level 10 in each world):**
- Multi-phase fight against a large boss creature.
- Phase 1: Type words to break the boss's shield.
- Phase 2: Type faster/longer phrases to deal damage.
- Phase 3: Rapid-fire short words to finish the boss.
- Boss has a health bar; Justin has 5 hit points.

### Difficulty Scaling

Justin's current level: intermediate (can type simple words without looking too much).

- World 1: Common 3-4 letter words (cat, tree, jump, fire)
- World 2: 4-5 letter words (sword, magic, brave, shield)
- World 3: 5-6 letter words and short 2-word phrases (dragon fire, dark knight)
- World 4: Full sentences (The knight rides through the forest.)
- World 5: Longer paragraphs, timed challenges, high speed requirements

Speed targets increase per world:
- World 1: No speed pressure, enemies move slowly
- World 2: Gentle speed increase
- World 3: Moderate pace
- World 4: Brisk pace, some time pressure
- World 5: Fast pace, real challenge

## Star Economy

### Design Constraints

- Budget: $5/week maximum
- Play time: 15-30 min/day assumed
- Model: Milestone-based redemption (stars are spent to cash out)

### Star Earning

**Per regular level:**

| Performance | Stars | Criteria |
|-------------|-------|----------|
| ⭐ Completed | 1 | Finished the level (any accuracy) |
| ⭐⭐ Good | 2 | Accuracy > 80% |
| ⭐⭐⭐ Great | 3 | Accuracy > 90% AND met speed target |

**Per boss battle:**

| Performance | Stars | Criteria |
|-------------|-------|----------|
| ⭐⭐⭐ Defeated | 3 | Beat the boss |
| ⭐⭐⭐⭐ Strong | 4 | Beat the boss with > 85% accuracy |
| ⭐⭐⭐⭐⭐ Flawless | 5 | Beat the boss with > 95% accuracy, no damage taken |

**Bonus stars:**

| Bonus | Stars | Condition |
|-------|-------|-----------|
| Daily bonus | +2 | Complete 3+ levels in one day |
| Streak bonus | +1 to +5 | Per consecutive day played (caps at +5) |

### Typical Session Math

A 20-minute session (~4 levels):
- Level stars: 4 levels × 2 avg = 8 stars
- Daily bonus: 2 stars
- Streak: 1-5 stars
- **Session total: ~11-15 stars**

Weekly (7 sessions): ~70-100 stars

### Milestone Redemptions

Stars are **spent** when redeemed (not cumulative thresholds).

| Stars Required | Cash Reward | Typical Time to Earn |
|----------------|-------------|----------------------|
| 50 ⭐ | $1.00 | ~4-5 days |
| 100 ⭐ | $2.50 | ~9-10 days |
| 250 ⭐ | $7.00 | ~3-4 weeks |

**Weekly average payout: ~$1.50-2.50** (well within $5 ceiling).

The tiered structure rewards patience — saving for 100 or 250 gives better value per star, teaching delayed gratification.

### Anti-Inflation Safeguards

- Stars can only be earned through gameplay (no freebies).
- Replaying already-completed levels earns reduced stars (1 star max on replay, regardless of performance).
- Daily and streak bonuses are capped.
- No star multiplication or "double star" events.

## Technical Architecture

### Stack

- **React 18+** with TypeScript
- **Vite** for build tooling
- **LocalStorage** for all data persistence (single user, single device)
- No backend, no authentication

### Project Structure

```
typestar/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Enemy.tsx        # Enemy with word display
│   │   ├── Knight.tsx       # Player character
│   │   ├── HealthBar.tsx    # HP display
│   │   ├── StarCounter.tsx  # Star balance display
│   │   └── TypingInput.tsx  # The typing input field
│   ├── game/                # Game engine logic
│   │   ├── GameEngine.ts    # Core game loop (spawn, move, collision)
│   │   ├── Scoring.ts       # Star calculation logic
│   │   └── Difficulty.ts    # Word selection, speed scaling
│   ├── data/                # Static game data
│   │   ├── words/           # Word lists per difficulty tier
│   │   ├── levels.ts        # Level configurations (world, enemies, boss)
│   │   └── milestones.ts    # Star redemption thresholds
│   ├── store/               # State management
│   │   ├── progress.ts      # Level completion, current world
│   │   ├── stars.ts         # Star balance, history
│   │   └── streaks.ts       # Daily streak tracking
│   ├── pages/               # Route-level components
│   │   ├── Home.tsx         # Title screen, world select
│   │   ├── LevelSelect.tsx  # Level grid for current world
│   │   ├── GamePlay.tsx     # Active gameplay screen
│   │   ├── BossArena.tsx    # Boss battle variant
│   │   ├── Results.tsx      # Post-level results & stars earned
│   │   └── StarShop.tsx     # View milestones, request redemption
│   ├── utils/               # Helpers
│   │   ├── timer.ts         # Session and level timers
│   │   ├── accuracy.ts      # Typing accuracy calculator
│   │   └── storage.ts       # LocalStorage read/write helpers
│   ├── App.tsx              # Root component with routing
│   └── main.tsx             # Entry point
├── public/
│   └── assets/              # Sprites, backgrounds (placeholder art initially)
├── tests/
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Data Model (LocalStorage)

```typescript
interface GameState {
  player: {
    name: string;            // "Justin"
    stars: number;           // Current star balance
    totalStarsEarned: number; // Lifetime total (for stats)
  };
  progress: {
    currentWorld: number;    // 1-5
    completedLevels: {
      [levelId: string]: {
        stars: number;       // Best star rating (1-3 or 1-5 for boss)
        accuracy: number;    // Best accuracy %
        completedAt: string; // ISO date
      };
    };
  };
  streaks: {
    currentStreak: number;
    lastPlayedDate: string;  // ISO date
  };
  redemptions: {
    history: Array<{
      date: string;
      starsSpent: number;
      cashValue: number;
      approved: boolean;     // For future parent dashboard
    }>;
  };
}
```

## What's NOT in v1

- Parent dashboard (add in v2)
- Sound effects and music
- Multiple player profiles
- Backend / cloud sync
- Achievements / badges system
- Custom avatar for the knight
- Leaderboards

## Future Enhancements (v2+)

- Parent dashboard with PIN protection (view progress, approve redemptions, adjust difficulty)
- Sound effects and background music
- Animated sprites and particle effects
- Additional game modes (falling words, speed race, story typing)
- Achievement badges for milestones
- Cloud backup of progress
