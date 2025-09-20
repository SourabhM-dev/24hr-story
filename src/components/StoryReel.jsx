import React, { useRef } from 'react';
import './StoryReel.css';

const StoryReel = ({ stories, onAddStory, onViewStories }) => {
  const fileInputRef = useRef(null);

  const handleAddClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      onAddStory(file);
    }
    event.target.value = null;
  };

  return (
    <div className="story-reel-container">
      <div className="story-reel">
        <div className="story-item" onClick={handleAddClick} role="button" tabIndex="0">
          <div className="story-circle story-circle-add">
            <span className="plus-icon">+</span>
          </div>
          <span className="story-username">Add Story</span>
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFileChange}
            accept="image/*"
          />
        </div>

        {stories.map((story) => (
          <div
            key={story.id}
            className="story-item"
            onClick={() => onViewStories(story.id)}
            role="button"
            tabIndex="0"
          >
            <div className={`story-circle ${story.viewed ? 'viewed' : ''}`}>
              <div className="story-thumbnail-wrapper">
                <img src={story.src} alt="Story thumbnail" className="story-thumbnail" />
              </div>
            </div>
            <span className="story-username">Your Story</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoryReel;