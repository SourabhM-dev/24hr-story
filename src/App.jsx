
import React, { useState, useEffect, useCallback } from 'react';
import StoryReel from './components/StoryReel';
import StoryViewer from './components/StoryViewer';
import { resizeImage } from './utils/imageUtils';
import './App.css';

const MAX_IMAGE_WIDTH = 1080;
const MAX_IMAGE_HEIGHT = 1920;
const STORY_DURATION_MS = 24 * 60 * 60 * 1000;
const VIEW_DURATION_MS = 5000;

function App() {
  const [stories, setStories] = useState([]);
  const [viewingStorySet, setViewingStorySet] = useState(null);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    const storedStories = JSON.parse(localStorage.getItem('storiesData')) || [];
    const now = Date.now();
    const validStories = storedStories.filter(story => (now - story.timestamp) < STORY_DURATION_MS);
    setStories(validStories);
    if (validStories.length < storedStories.length) {
      localStorage.setItem('storiesData', JSON.stringify(validStories));
    }
  }, []);

  const handleAddStory = async (file) => {
    if (!file) return;
    try {
      const base64Image = await resizeImage(file, MAX_IMAGE_WIDTH, MAX_IMAGE_HEIGHT);
      const newStory = {
        id: `story-${Date.now()}`,
        src: base64Image,
        timestamp: Date.now(),
        viewed: false,
      };
      const updatedStories = [newStory, ...stories];
      setStories(updatedStories);
      localStorage.setItem('storiesData', JSON.stringify(updatedStories));
    } catch (error) {
      console.error("Error processing image:", error);
      alert("Failed to process image. Please try a different one.");
    }
  };

  const handleViewStories = (clickedStoryId) => {
    const startIndex = stories.findIndex(s => s.id === clickedStoryId);
    if (startIndex !== -1) {
      setViewingStorySet({ stories: [...stories], startIndex });
      markStoryAsViewedInReel(clickedStoryId);
    }
  };

  const handleCloseViewer = () => {
    setViewingStorySet(null);
  };

  const handleDeleteStory = useCallback((storyIdToDelete) => {
    const updatedStories = stories.filter(story => story.id !== storyIdToDelete);
    setStories(updatedStories);
    localStorage.setItem('storiesData', JSON.stringify(updatedStories));

    if (viewingStorySet) {
      const remainingViewerStories = viewingStorySet.stories.filter(s => s.id !== storyIdToDelete);

      if (remainingViewerStories.length === 0) {
        handleCloseViewer();
      } else {
        const deletedIndex = viewingStorySet.stories.findIndex(s => s.id === storyIdToDelete);
        let newStartIndex = viewingStorySet.startIndex;
        if (deletedIndex < newStartIndex) {
          newStartIndex = newStartIndex - 1;
        } else if (deletedIndex === newStartIndex) {
          newStartIndex = Math.min(newStartIndex, remainingViewerStories.length - 1);
        }

        setViewingStorySet({
          stories: remainingViewerStories,
          startIndex: newStartIndex
        });
      }
    }
  }, [stories, viewingStorySet]);

  const markStoryAsViewedInReel = (storyId) => {
    setStories(prevStories => {
      const newStories = prevStories.map(s =>
        (s.id === storyId && !s.viewed) ? { ...s, viewed: true } : s
      );
      if (JSON.stringify(newStories) !== JSON.stringify(prevStories)) {
        localStorage.setItem('storiesData', JSON.stringify(newStories));
      }
      return newStories;
    });
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Stories</h1>
        <button
          className="theme-toggle"
          onClick={() => setDarkMode(prev => !prev)}
          aria-label="Toggle theme"
        >
          {darkMode ? "☀️" : "🌙"}
        </button>
      </header>

      <StoryReel
        stories={stories}
        onAddStory={handleAddStory}
        onViewStories={handleViewStories}
      />

      {viewingStorySet && viewingStorySet.stories.length > 0 && (
        <StoryViewer
          key={viewingStorySet.startIndex + viewingStorySet.stories.map(s => s.id).join('-')}
          storySet={viewingStorySet}
          onClose={handleCloseViewer}
          onDeleteStory={handleDeleteStory}
          viewDuration={VIEW_DURATION_MS}
          onStoryViewed={markStoryAsViewedInReel}
        />
      )}

      <main className="app-content">
        <h2>Welcome to the Stories App!</h2>
        <p>Add a new story by clicking the "+" button in the reel above. Click any story to watch it.</p>
        <p>Stories will automatically disappear after 24 hours.</p>
      </main>
    </div>
  );
}

export default App;