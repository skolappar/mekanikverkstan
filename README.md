# 🔧 Contraption Lab

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Featured on Skolappar](https://img.shields.io/badge/Featured%20on-Skolappar.com-blue)](https://www.skolappar.com)

**A STEM Physics Puzzle Game** inspired by "The Incredible Machine" - Build Rube Goldberg contraptions to solve puzzles!

🎮 **[Play Now](https://www.skolappar.com)** | 📚 **[Featured on Skolappar.com](https://www.skolappar.com)**

---

## 📖 Overview

Contraption Lab is an open-source educational physics puzzle game where players build chain-reaction machines using various mechanical, electrical, and interactive parts. Designed for STEM education, it teaches physics concepts through hands-on experimentation.

### ✨ Features

- **🧩 Puzzle Mode**: 20 progressive levels teaching physics concepts
- **🎨 Sandbox Mode**: Unlimited creativity with all parts unlocked
- **📱 Responsive Design**: Works on desktop, tablet, and mobile
- **👆 Touch Support**: Full iPad/tablet touch controls
- **💾 Save/Load**: Save and load your contraptions
- **🔊 Sound Effects**: Immersive audio feedback
- **⭐ Star Rating**: 3-star challenge system
- **↩️ Undo/Redo**: Full undo/redo history

---

## 🧰 Parts Library (27 Parts)

### 🔴 Balls (Starting Objects)
| Part | Description |
|------|-------------|
| **Bowling Ball** | Heavy ball with high momentum, good for pushing heavy objects |
| **Tennis Ball** | Light bouncy ball, good for precise movements |
| **Basketball** | Medium weight with high bounce |
| **Golf Ball** | Small and fast, fits through tight spaces |
| **Beach Ball** | Very light, affected by air and fans |

### 📐 Ramps & Surfaces
| Part | Description |
|------|-------------|
| **Ramp** | Angled surface for rolling balls downward |
| **Curved Ramp** | Smooth curved surface for momentum transfer |
| **Funnel** | Catches and directs balls to a single point |
| **Pipe** | Enclosed tube that transports balls |
| **Trampoline** | Bouncy surface that launches objects upward |
| **Conveyor Belt** | Moving surface that transports objects horizontally |

### ⚙️ Mechanical Parts
| Part | Description |
|------|-------------|
| **Seesaw** | Balanced lever that tips when weight is applied |
| **Pulley** | Rope and wheel system for lifting objects |
| **Gear** | Rotating cog that transfers rotational motion |
| **Pendulum** | Swinging weight for timing-based puzzles |
| **Spring** | Compressed spring that releases stored energy |
| **Lever** | Pivoting bar for mechanical advantage |

### 🎯 Interactive Parts
| Part | Description |
|------|-------------|
| **Button** | Pressure-activated trigger for other mechanisms |
| **Switch** | Toggle that changes state when hit |
| **Balloon** | Floats upward, can lift light objects |
| **Fan** | Creates air current to push light objects |
| **Magnet** | Attracts metal objects within range |
| **Rope** | Flexible connection between objects |

### 💥 Explosive & Special
| Part | Description |
|------|-------------|
| **Dynamite** | Explodes on impact, launching nearby objects |
| **Rocket** | Self-propelled projectile |
| **Cannon** | Launches projectiles in set direction |

### ⚡ Electrical
| Part | Description |
|------|-------------|
| **Battery** | Power source for electrical components |
| **Light Bulb** | Illuminates when powered, can trigger sensors |

---

## 🎮 Level Guide

### Tutorial Levels (1-5) ⭐
Learn the basics of physics and contraption building.

| Level | Name | Objective | Key Concepts |
|-------|------|-----------|--------------|
| 1 | **First Roll** | Guide ball to goal using a ramp | Gravity, inclined planes |
| 2 | **Bounce House** | Use trampolines to reach goal | Elasticity, energy transfer |
| 3 | **Chain Reaction** | Trigger multiple dominoes | Momentum transfer |
| 4 | **Up and Over** | Use seesaw to launch ball | Levers, mechanical advantage |
| 5 | **Tunnel Vision** | Navigate ball through pipes | Trajectory, enclosed paths |

### Medium Levels (6-10) ⭐⭐
Combine multiple mechanics for more complex solutions.

| Level | Name | Objective | Key Concepts |
|-------|------|-----------|--------------|
| 6 | **Fan Club** | Use fans to guide beach ball | Air resistance, force |
| 7 | **Magnet Magic** | Attract metal ball to goal | Magnetism, attraction |
| 8 | **Conveyor Chaos** | Navigate moving platforms | Relative motion |
| 9 | **Pendulum Timing** | Time swings to hit targets | Periodic motion, timing |
| 10 | **Gear Train** | Transfer rotation through gears | Rotational mechanics |

### Hard Levels (11-15) ⭐⭐⭐
Master advanced physics with challenging puzzles.

| Level | Name | Objective | Key Concepts |
|-------|------|-----------|--------------|
| 11 | **Balloon Lift** | Float objects to high platforms | Buoyancy, lift |
| 12 | **Explosive Entry** | Use dynamite to clear path | Kinetic energy, explosions |
| 13 | **Pulley System** | Lift heavy objects with pulleys | Mechanical advantage |
| 14 | **Spring Loaded** | Chain spring releases | Potential energy |
| 15 | **Electric Dreams** | Power sequence of devices | Circuits, electricity |

### Expert Levels (16-20) ⭐⭐⭐⭐
The ultimate contraption challenges!

| Level | Name | Objective | Key Concepts |
|-------|------|-----------|--------------|
| 16 | **Rube's Revenge** | 10+ step chain reaction | All mechanics combined |
| 17 | **Rocket Science** | Launch rocket to target | Propulsion, trajectory |
| 18 | **The Gauntlet** | Navigate obstacle course | Precision, timing |
| 19 | **Cannon Combo** | Chain cannon shots | Projectile motion |
| 20 | **Master Builder** | Ultimate puzzle | Everything you've learned |

---

## ⭐ Star Rating System

Each level awards 1-3 stars based on performance:

| Stars | Criteria |
|-------|----------|
| ⭐ | Complete the objective |
| ⭐⭐ | Complete under par time OR using fewer parts |
| ⭐⭐⭐ | Complete under par time AND using minimum parts |

**Total Stars Available**: 60 stars across 20 levels

---

## 🛠️ Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Matter.js** - 2D physics engine
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Framer Motion** - Animations

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or bun

### Installation

```bash
# Clone the repository
git clone https://github.com/magnusfroste/contraption-lab.git

# Navigate to project directory
cd contraption-lab

# Install dependencies
npm install

# Start development server
npm run dev
```

### Build for Production

```bash
npm run build
```

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

**Sharing is caring!** 💜

---

## 👤 Credits

Created by **[@magnusfroste](https://twitter.com/magnusfroste)**

Featured on **[Skolappar.com](https://www.skolappar.com)** - Swedish Educational Apps Directory

---

## 🔗 Links

- 🎮 [Play the Game](https://www.skolappar.com)
- 📚 [Skolappar.com](https://www.skolappar.com)
- 🐦 [Twitter @magnusfroste](https://twitter.com/magnusfroste)
