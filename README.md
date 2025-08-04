# Smart Recipe Generator & Meal Planner

An AI-powered React application that generates personalized recipes, creates meal plans, and manages shopping lists using Claude AI.

## Features

### 🍳 AI Recipe Generation
- Generate recipes based on available ingredients
- Customize by dietary restrictions, cuisine type, and cooking time
- Get detailed nutritional information and cooking tips

### 📅 Meal Planning
- Create weekly meal plans with drag-and-drop interface
- Nutritional overview and meal tracking
- Save and reuse meal plans

### 🛒 Smart Shopping Lists
- Auto-generate shopping lists from meal plans
- Categorized ingredients with quantity consolidation
- Check-off functionality and export options

### 👤 User Features
- Personal recipe collection and favorites
- Dietary preference profiles
- Recipe rating and review system
- Social sharing capabilities

## Tech Stack

- **Frontend**: React 18 with functional components and hooks
- **Styling**: Tailwind CSS for responsive design
- **State Management**: React Context API + useReducer
- **AI Integration**: Anthropic Claude API
- **Build Tool**: Vite
- **Data Persistence**: localStorage (expandable to backend)

## Getting Started

### Prerequisites
- Node.js (v18.16.0 or higher)
- npm or yarn
- Anthropic Claude API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd smart-recipe-gen
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```
Add your Claude API key to `.env`:
```
VITE_CLAUDE_API_KEY=your_api_key_here
```

4. Start the development server:
```bash
npm run dev
```

## Project Structure

```
src/
├── components/
│   ├── common/          # Reusable UI components
│   ├── recipe/          # Recipe-specific components
│   ├── meal-planning/   # Meal planning components
│   └── social/          # Social features
├── contexts/            # React Context providers
├── hooks/               # Custom React hooks
├── services/            # API integration services
├── utils/               # Utility functions
└── pages/               # Page components
```

## API Integration

This app integrates with the Anthropic Claude API for:
- Recipe generation based on ingredients and preferences
- Meal plan creation with dietary considerations
- Nutritional analysis and cooking suggestions

## Development Phases

- [x] **Phase 1**: Project setup and foundation
- [ ] **Phase 2**: Recipe generation core functionality
- [ ] **Phase 3**: Meal planning system
- [ ] **Phase 4**: Shopping list generator
- [ ] **Phase 5**: User features and data management
- [ ] **Phase 6**: Social features
- [ ] **Phase 7**: UI/UX polish and responsive design
- [ ] **Phase 8**: Testing and documentation

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Changelog

See [claude_changelog.md](./claude_changelog.md) for detailed development history.
