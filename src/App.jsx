
import React, { useState, useEffect, useCallback } from 'react';
import StoryReel from './components/StoryReel';
import StoryViewer from './components/StoryViewer';
import { resizeImage } from './utils/imageUtils';
import appLogo from './assets/logo.svg';
import './App.css';

const MAX_IMAGE_WIDTH = 1080;
const MAX_IMAGE_HEIGHT = 1920;
const STORY_DURATION_MS = 24 * 60 * 60 * 1000;
const VIEW_DURATION_MS = 5000; // Display each story for 5 seconds

function App() {
  const [stories, setStories] = useState([]);
  const [viewingStorySet, setViewingStorySet] = useState(null);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");

    const updateStories = useCallback((updater) => {
    setStories(prevStories => {
      const nextStories = typeof updater === 'function' ? updater(prevStories) : updater;
      if (nextStories === prevStories) {
        return prevStories;
      }
      try {
        localStorage.setItem('storiesData', JSON.stringify(nextStories));
      } catch (storageError) {
        console.error('Unable to persist stories to localStorage:', storageError);
      }
      return nextStories;
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    try {
      const storedStoriesRaw = localStorage.getItem('storiesData');
      if (!storedStoriesRaw) {
        return;
      }

      const parsedStories = JSON.parse(storedStoriesRaw);
      if (!Array.isArray(parsedStories)) {
        console.warn('Unexpected stories data shape. Clearing stored stories.');
        localStorage.removeItem('storiesData');
        return;
      }

      const now = Date.now();
      const validStories = parsedStories.filter(story => (now - story.timestamp) < STORY_DURATION_MS);
      setStories(validStories);

      if (validStories.length < parsedStories.length) {
        localStorage.setItem('storiesData', JSON.stringify(validStories));
      }
    } catch (error) {
      console.error('Failed to read stories from localStorage:', error);
      localStorage.removeItem('storiesData');
    }
  }, []);

  const handleAddStory = useCallback(async (file) => {
    if (!file) return;
     if (!file.type || !file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }

    try {
      const base64Image = await resizeImage(file, MAX_IMAGE_WIDTH, MAX_IMAGE_HEIGHT);
      const newStory = {
        id: `story-${Date.now()}`,
        src: base64Image,
        timestamp: Date.now(),
        viewed: false,
      };
       updateStories(prevStories => [newStory, ...prevStories]);
    } catch (error) {
      console.error("Error processing image:", error);
      alert("Failed to process image. Please try a different one.");
    }
  }, [updateStories]);

  const handleViewStories = useCallback((clickedStoryId) => {
    const startIndex = stories.findIndex(s => s.id === clickedStoryId);
    if (startIndex !== -1) {
      setViewingStorySet({ stories: stories.slice(), startIndex });
    }
  }, [stories]);

  const handleCloseViewer = useCallback(() => {
    setViewingStorySet(null);
  }, []);

  const handleDeleteStory = useCallback((storyIdToDelete) => {
    const updatedStories = stories.filter(story => story.id !== storyIdToDelete);
    setStories(updatedStories);
    localStorage.setItem('storiesData', JSON.stringify(updatedStories));

    setViewingStorySet(prevSet => {
      if (!prevSet) return null;

      const remainingViewerStories = prevSet.stories.filter(s => s.id !== storyIdToDelete);
      if (remainingViewerStories.length === 0) {
        
         return null;
      }
    

  const deletedIndex = prevSet.stories.findIndex(s => s.id === storyIdToDelete);
      let newStartIndex = prevSet.startIndex;

      if (deletedIndex < newStartIndex) {
        newStartIndex = Math.max(0, newStartIndex - 1);
      } else if (deletedIndex === newStartIndex) {
        newStartIndex = Math.min(newStartIndex, remainingViewerStories.length - 1);
      }
    return {
        stories: remainingViewerStories,
        startIndex: newStartIndex
      };
    });
  }, [updateStories]);

  const markStoryAsViewedInReel = useCallback((storyId) => {
    updateStories(prevStories => {
      let hasChanged = false;
      const nextStories = prevStories.map(story => {
        if (story.id === storyId && !story.viewed) {
          hasChanged = true;
          return { ...story, viewed: true };
        }
        return story;
      });

      return hasChanged ? nextStories : prevStories;
    });
  }, [updateStories]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-left">
          <img src={appLogo} alt="Stories logo" className="app-logo" />
          <h1>Stories</h1>
        </div>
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