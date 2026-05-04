# Allincrew SNS Intelligence — Design System

## Brand
- **Name:** Allincrew
- **Concept:** 클래식 패션 매거진 + 데이터 대시보드의 조화
- **Tone:** 고급스럽고 절제된, 에디토리얼

## Color Palette
```
--color-primary:       #8B1A1A   /* Deep Crimson */
--color-primary-light: #C41E3A   /* Vivid Red */
--color-primary-dark:  #5C1010   /* Burgundy */
--color-accent:        #D4AF37   /* Antique Gold */
--color-bg:            #FAF8F5   /* Warm Cream */
--color-bg-card:       #FFFFFF
--color-surface:       #F2EDE8   /* Parchment */
--color-text:          #1A1208   /* Near Black */
--color-text-muted:    #6B5E52   /* Warm Brown */
--color-border:        #E5DDD4
--color-sidebar:       #1A0A0A   /* Deep Dark Red */
--color-sidebar-text:  #F5EDE8
```

## Typography
- **Display/Heading:** Playfair Display (serif) — elegant, editorial
- **Body/UI:** DM Sans — clean, modern
- **Mono:** JetBrains Mono — data/numbers

## Layout
- **Sidebar:** 240px fixed, dark crimson (#1A0A0A)
- **Content:** fluid, max 1440px
- **Card radius:** 4px (squared, classic)
- **Border:** 1px solid var(--color-border)

## Components
- Charts: Recharts with crimson/gold palette
- Badges: subtle with colored text
- Buttons: primary = crimson fill, secondary = outlined
- Tables: minimal, alternating row tint

## Icons
- Lucide React

## Motion
- Page transitions: fade + slight translateY
- Sidebar hover: subtle background shift
- Cards: no hover scale — instead border color shift

## Anti-patterns
- No rounded-full cards
- No purple/blue gradients
- No Inter/Roboto fonts
- No heavy shadows
