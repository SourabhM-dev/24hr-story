import React, { useState, useEffect, useCallback } from 'react';
import { useSwipeable } from 'react-swipeable';
import './StoryViewer.css';

const CloseIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
const ChevronLeftIcon = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"></polyline></svg>;
const ChevronRightIcon = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>;
const TrashIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>;

const StoryViewer = ({ storySet, onClose, onDeleteStory, viewDuration, onStoryViewed }) => {
  const { stories, startIndex } = storySet;
  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const [progress, setProgress] = useState(0);
  
  const currentStory = stories[currentIndex];
  const navigateStory = useCallback((direction) => {
  setCurrentIndex(prevIndex => {
      const nextIndex = prevIndex + direction;
      if (nextIndex >= 0 && nextIndex < stories.length) {
        return nextIndex;
      }
      if (direction === 1) {
        onClose();
      }
      return prevIndex;
    });
  }, [stories.length, onClose]);

  useEffect(() => {
    if (!currentStory) {
      return undefined;
    }

    onStoryViewed(currentStory.id);
    setProgress(0);

    let frameId;
    let completionFrameId;
    const startTime = performance.now();

    const updateProgress = (now) => {
      const elapsedTime = now - startTime;
      const ratioComplete = Math.min(elapsedTime / viewDuration, 1);
      setProgress(ratioComplete * 100);

      if (ratioComplete >= 1) {
        completionFrameId = requestAnimationFrame(() => navigateStory(1));
        return;
      }
    

     frameId = requestAnimationFrame(updateProgress);
    };

    frameId = requestAnimationFrame(updateProgress);

    return () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
      if (completionFrameId) {
        cancelAnimationFrame(completionFrameId);
      }
    };
  }, [currentStory, viewDuration, onStoryViewed, navigateStory]);


  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (currentStory) {
      onDeleteStory(currentStory.id);
    }
  };

  const handleNavigationClick = (e, direction) => {
    e.stopPropagation();
    navigateStory(direction);
  };

  const swipeHandlers = useSwipeable({
    onSwipedLeft: () => navigateStory(1),
    onSwipedRight: () => navigateStory(-1),
    preventScrollOnSwipe: true,
    trackMouse: true,
    onTap: (eventData) => {
      const target = eventData.event.target;
      if (target.closest('.story-control-button') || target.closest('.story-nav-button')) {
        return;
      }
      const screenWidth = window.innerWidth;
      if (eventData.event.clientX < screenWidth / 2) {
        navigateStory(-1);
      } else {
        navigateStory(1);
      }
    }
  });

  
  if (!currentStory) return null;
  const timeRemainingSeconds = Math.max(
    Math.ceil((viewDuration * (1 - progress / 100)) / 1000),
    0
  );


  return (
    <div className="story-viewer-overlay" {...swipeHandlers}>
      <div className="story-viewer-content">
        <div className="story-progress-bars">
          {stories.map((story, index) => (
            <div key={story.id} className="progress-bar-segment">
              <div
                className="progress-bar-fill"
                style={{ width: index < currentIndex ? '100%' : (index === currentIndex ? `${progress}%` : '0%') }}
              ></div>
            </div>
          ))}
        </div>

        <div className="story-header">
          <div className="story-user-info">
            <span className="story-user-name">Your Story</span>
            <span className="story-timestamp">
              {new Date(currentStory.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="story-time-remaining">{timeRemainingSeconds}s left</span>
          </div>
          <div className="story-controls">
            <button onClick={handleDeleteClick} className="story-control-button" aria-label="Delete story">
              <TrashIcon />
            </button>
            <button onClick={onClose} className="story-control-button" aria-label="Close stories">
              <CloseIcon />
            </button>
          </div>
        </div>

        <img src={currentStory.src} alt="Full screen story" className="story-image" />

        <button onClick={(e) => handleNavigationClick(e, -1)} className="story-nav-button prev" aria-label="Previous story">
          <ChevronLeftIcon />
        </button>
        <button onClick={(e) => handleNavigationClick(e, 1)} className="story-nav-button next" aria-label="Next story">
          <ChevronRightIcon />
        </button>
      </div>
    </div>
  );
};

export default StoryViewer;