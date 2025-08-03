import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import { 
  FaTwitter, FaFacebook, FaWhatsapp, FaLink, 
  FaShare, FaRegCopy, FaMoon, FaSun, 
  FaStar, FaRegStar, FaVolumeUp, FaVolumeMute, 
  FaCalendarAlt, FaSearch, FaHistory 
} from 'react-icons/fa';


const gradients = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
  'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)',
  'linear-gradient(135deg, #a6c1ee 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)',
];


const categories = ['Any', 'Programming', 'Pun', 'Spooky', 'Christmas'];

function App() {
  
  const [joke, setJoke] = useState({ 
    setup: 'Loading a joke...', 
    punchline: '' 
  });
  
  
  const [isLoading, setIsLoading] = useState(false);
  const [showPunchline, setShowPunchline] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [currentGradient, setCurrentGradient] = useState(gradients[0]);
  
  
  const [jokeCount, setJokeCount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('Any');
  
  
  const [favorites, setFavorites] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  
  
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [copySuccess, setCopySuccess] = useState('');
  
  
  const [ratings, setRatings] = useState(() => {
    const saved = localStorage.getItem('jokeRatings');
    return saved ? JSON.parse(saved) : {};
  });
  const [currentRating, setCurrentRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSynthesis, setSpeechSynthesis] = useState(null);
  const [utterance, setUtterance] = useState(null);
  
  
  const [jokeOfTheDay, setJokeOfTheDay] = useState(null);
  const [showJokeOfTheDay, setShowJokeOfTheDay] = useState(false);
  
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  

  const [jokeHistory, setJokeHistory] = useState(() => {
    const saved = localStorage.getItem('jokeHistory');
    return saved ? JSON.parse(saved) : [];
  });
  const [showHistory, setShowHistory] = useState(false);
  

  const [animationClass, setAnimationClass] = useState('');

  const getTodayDateKey = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  };

  
  const getJokeOfTheDay = async () => {
    const todayKey = getTodayDateKey();
    const cachedJoke = localStorage.getItem('jokeOfTheDay');
    
    if (cachedJoke) {
      const { date, joke } = JSON.parse(cachedJoke);
      if (date === todayKey) {
        return joke;
      }
    }

    
    try {
      const response = await axios.get('https://v2.jokeapi.dev/joke/Any?type=twopart');
      const newJoke = {
        setup: response.data.setup || response.data.joke || 'Why did the chicken cross the road?',
        punchline: response.data.delivery || response.data.punchline || 'To get to the other side!',
        id: 'jotd-' + Date.now(),
        isJokeOfTheDay: true
      };
      
      
      localStorage.setItem('jokeOfTheDay', JSON.stringify({
        date: todayKey,
        joke: newJoke
      }));
      
      return newJoke;
    } catch (error) {
      console.error('Error fetching joke of the day:', error);
      return {
        setup: 'Why was the math book sad?',
        punchline: 'Because it had too many problems!',
        id: 'jotd-fallback',
        isJokeOfTheDay: true
      };
    }
  };

  
  useEffect(() => {
    const loadJokeOfTheDay = async () => {
      const jotd = await getJokeOfTheDay();
      setJokeOfTheDay(jotd);
    };
    loadJokeOfTheDay();
  }, []);

  
  const toggleJokeOfTheDay = async () => {
    applyAnimation('animate-tada');
    if (!showJokeOfTheDay) {
      // Switch to Joke of the Day
      const jotd = await getJokeOfTheDay();
      setJoke(jotd);
      setShowPunchline(true);
      setShowJokeOfTheDay(true);
    } else {
      // Switch back to Random Jokes
      setShowJokeOfTheDay(false);
      fetchJoke(selectedCategory);
    }
  };

  
  const searchJokes = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    setIsSearching(true);
    setShowSearchResults(true);
    setShowJokeOfTheDay(false);
    
    
    if (!showSearchResults) {
      fetchJoke(selectedCategory);
    }
    
    try {
      const response = await axios.get(`https://v2.jokeapi.dev/joke/Any?contains=${encodeURIComponent(searchTerm)}&amount=10`);
      
      if (response.data.error === false) {
        
        const jokes = response.data.jokes || [response.data];
        
        const formattedJokes = jokes.map(joke => ({
          setup: joke.setup || joke.joke || 'Here\'s a funny one...',
          punchline: joke.delivery || joke.punchline || '',
          id: `search-${joke.id || Date.now() + Math.random()}`,
          category: joke.category || 'Any'
        }));
        
        setSearchResults(formattedJokes);
        
        
        if (formattedJokes.length > 0) {
          setJoke(formattedJokes[0]);
          setShowPunchline(true);
        } else {
          setJoke({
            setup: `No jokes found for "${searchTerm}"`,
            punchline: 'Try a different search term!',
            id: 'no-results'
          });
        }
      } else {
        throw new Error('No jokes found');
      }
    } catch (error) {
      console.error('Error searching jokes:', error);
      setJoke({
        setup: `Error searching for "${searchTerm}"`,
        punchline: 'Please try again later!',
        id: 'search-error'
      });
    } finally {
      setIsSearching(false);
    }
  };
  
  
  const handleSearchResultClick = (result) => {
    setJoke(result);
    setShowPunchline(true);
  };
  
  
  const clearSearch = () => {
    
    setSearchTerm('');
    setShowSearchResults(false);
    setSearchResults([]);
    
    
    if (joke && !joke.id.startsWith('search-') && joke.id !== 'no-results' && joke.id !== 'search-error') {
      
      if (showSearchResults) {
        fetchJoke(selectedCategory);
      }
      return;
    }
    
    
    fetchJoke(selectedCategory);
  };

  const addToHistory = (jokeToAdd) => {
    
    if (jokeHistory.length > 0 && jokeHistory[0].id === jokeToAdd.id) return;
    
    
    const newHistory = [
      {
        ...jokeToAdd,
        viewedAt: new Date().toISOString(),
        category: selectedCategory
      },
      ...jokeHistory.filter(item => item.id !== jokeToAdd.id) // Remove duplicates
    ].slice(0, 50); 
    
    setJokeHistory(newHistory);
  };

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear your joke history?')) {
      setJokeHistory([]);
    }
  };

  const viewHistoryItem = (historyItem) => {
    setJoke(historyItem);
    setShowPunchline(true);
    setShowHistory(false);
    setShowSearchResults(false);
    setShowJokeOfTheDay(false);
  };

  const fetchJoke = async (category = '') => {
    
    if (!showSearchResults) {
      setIsLoading(true);
    }
    setShowPunchline(false);
    
    
    if (showSearchResults && !category) return;
    
    try {
      let url;
      if (category && category !== 'Any') {
        url = `https://official-joke-api.appspot.com/jokes/${category.toLowerCase()}/random`;
      } else {
        
        const endpoints = [
          'https://official-joke-api.appspot.com/random_joke',
          'https://official-joke-api.appspot.com/jokes/random',
          'https://v2.jokeapi.dev/joke/Any?type=twopart'
        ];
        
        
        for (const endpoint of endpoints) {
          try {
            const response = await axios.get(endpoint, { timeout: 5000 });
            const jokeData = Array.isArray(response.data) ? response.data[0] : response.data;
            
            
            let setup, punchline, id;
            
            if (jokeData.setup && jokeData.punchline) {
              
              setup = jokeData.setup;
              punchline = jokeData.punchline;
              id = jokeData.id || Date.now();
            } else if (jokeData.joke) {
              
              setup = jokeData.joke;
              punchline = '';
              id = jokeData.id || Date.now();
            } else if (jokeData.type === 'twopart') {
              
              setup = jokeData.setup || jokeData.joke;
              punchline = jokeData.delivery || '';
              id = jokeData.id || Date.now();
            } else {
              continue;  
            }
            
            const newJoke = {
              setup: setup || 'Here\'s a funny one...',
              punchline: punchline || '...just kidding!',
              id: id
            };
            
            setJoke(newJoke);
            
        
            if (!showSearchResults) {
              addToHistory(newJoke);
            }
            
            setJokeCount(prev => prev + 1);
            setCurrentGradient(gradients[Math.floor(Math.random() * gradients.length)]);
            return; 
          } catch (err) {
            console.log(`Tried ${endpoint}, but failed. Trying next...`);
            continue; 
          }
        }
        
        throw new Error('All joke endpoints failed');
      }
      
      
      const response = await axios.get(url, { timeout: 5000 });
      const jokeData = Array.isArray(response.data) ? response.data[0] : response.data;
      
      const newJoke = {
        setup: jokeData.setup || jokeData.joke || 'Here\'s a funny one...',
        punchline: jokeData.punchline || '',
        id: jokeData.id || Date.now()
      };
      
      setJoke(newJoke);
      
      
      if (!showSearchResults) {
        addToHistory(newJoke);
      }
      
      setJokeCount(prev => prev + 1);
      setCurrentGradient(gradients[Math.floor(Math.random() * gradients.length)]);
      
    } catch (error) {
      console.error('Error fetching joke:', error);
    
      const fallbackJokes = [
        { setup: "Why don't scientists trust atoms?", punchline: "Because they make up everything!" },
        { setup: "Did you hear about the mathematician who's afraid of negative numbers?", punchline: "He'll stop at nothing to avoid them!" },
        { setup: "Why don't eggs tell jokes?", punchline: "They'd crack each other up!" }
      ];
      const randomJoke = fallbackJokes[Math.floor(Math.random() * fallbackJokes.length)];
      
      setJoke({
        setup: randomJoke.setup,
        punchline: randomJoke.punchline,
        id: Date.now()
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = () => {
    applyAnimation('animate-pulse');
    if (favorites.some(fav => fav.id === joke.id)) {
      setFavorites(favorites.filter(fav => fav.id !== joke.id));
    } else {
      setFavorites([...favorites, { ...joke, category: selectedCategory }]);
      
      const favoriteBtn = document.querySelector('.favorite-btn');
      if (favoriteBtn) {
        favoriteBtn.style.animation = 'tada 1s';
        setTimeout(() => {
          favoriteBtn.style.animation = '';
        }, 1000);
      }
    }
  };

  const isFavorite = favorites.some(fav => fav.id === joke.id);

  useEffect(() => {
    fetchJoke();
  }, [selectedCategory]);

  
  const shareJoke = (platform) => {
    const jokeText = `${joke.setup} ${joke.punchline ? ' - ' + joke.punchline : ''}`;
    const shareUrl = window.location.href;
    const message = `Check out this joke: ${jokeText}\n\n${shareUrl}`;
    
    switch(platform) {
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(jokeText)}&url=${encodeURIComponent(shareUrl)}`);
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(jokeText)}`, 'facebook-share-dialog', 'width=800,height=600');
        break;
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(message)}`);
        break;
      case 'copy':
        navigator.clipboard.writeText(message);
        setCopySuccess('Copied to clipboard!');
        setTimeout(() => setCopySuccess(''), 2000);
        break;
      default:
        break;
    }
    setShowShareOptions(false);
  };

  
  const toggleDarkMode = () => {
    applyAnimation('animate-shake');
    // Slight delay to see the shake animation
    setTimeout(() => {
      setDarkMode(!darkMode);
    }, 300);
  };

  
  useEffect(() => {
    localStorage.setItem('jokeRatings', JSON.stringify(ratings));
  }, [ratings]);
  
  useEffect(() => {
    localStorage.setItem('jokeHistory', JSON.stringify(jokeHistory));
  }, [jokeHistory]);

  
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [darkMode]);


  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setSpeechSynthesis(window.speechSynthesis);
    } else {
      console.warn('Speech Synthesis not supported in this browser.');
    }
  }, []);

  
  useEffect(() => {
    return () => {
      if (speechSynthesis) {
        speechSynthesis.cancel();
      }
    };
  }, [speechSynthesis]);


  useEffect(() => {
    setCurrentRating(ratings[joke.id] || 0);
    setHoverRating(0);

    if (speechSynthesis) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [joke.id, speechSynthesis]);

  
  const rateJoke = (rating) => {
    setCurrentRating(rating);
    setRatings(prev => ({
      ...prev,
      [joke.id]: rating
    }));
  };

  
  const toggleSpeak = () => {
    if (!speechSynthesis) {
      alert('Text-to-speech is not supported in your browser.');
      return;
    }

    
    if (isSpeaking) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }


    const jokeText = `${joke.setup} ${joke.punchline ? joke.punchline : ''}`;
    const newUtterance = new SpeechSynthesisUtterance(jokeText);
    
    
    newUtterance.rate = 1;
    newUtterance.pitch = 1;
    newUtterance.volume = 1;
    

    const voices = speechSynthesis.getVoices();
    const preferredVoices = voices.filter(voice => 
      voice.lang.includes('en') && voice.name.includes('Google')
    );
    
    if (preferredVoices.length > 0) {
      newUtterance.voice = preferredVoices[0];
    } else if (voices.length > 0) {
      newUtterance.voice = voices[0];
    }
    

    newUtterance.onend = () => {
      setIsSpeaking(false);
    };
    
    newUtterance.onerror = (event) => {
      console.error('SpeechSynthesis error:', event);
      setIsSpeaking(false);
    };
    
    
    speechSynthesis.speak(newUtterance);
    setUtterance(newUtterance);
    setIsSpeaking(true);
  };


  const getAverageRating = () => {
    // Get all ratings for the current joke
    const jokeRatings = ratings[joke.id] ? [ratings[joke.id]] : [];
    
    // If there are no ratings yet, return 0
    if (jokeRatings.length === 0) return '0.0';
    
    // Calculate the average rating
    const sum = jokeRatings.reduce((acc, curr) => acc + curr, 0);
    const average = sum / jokeRatings.length;
    
    // Return the average with one decimal place
    return average.toFixed(1);
  };


  const toggleHistory = () => {
    setShowHistory(!showHistory);
    if (showSearchResults) {
      setShowSearchResults(false);
    }
  };

  
  const applyAnimation = (animation) => {
    setAnimationClass(animation);
    
    setTimeout(() => setAnimationClass(''), 1000);
  };


  const getNextJoke = () => {
    applyAnimation('animate-flip');
    fetchJoke(selectedCategory);
  };

  
  const togglePunchline = () => {
    if (!showPunchline) {
      applyAnimation('animate-tada');
    
      setTimeout(() => {
        const punchlineElement = document.querySelector('.joke-punchline.show');
        if (punchlineElement) {
          punchlineElement.style.animation = 'bounceIn 0.6s ease-out';
        }
      }, 100);
    }
    setShowPunchline(!showPunchline);
  };

  return (
    <div className={`app ${darkMode ? 'dark-mode' : ''} ${showHistory ? 'history-visible' : ''}`} style={{ background: currentGradient, transition: 'background 0.5s ease' }}>
      <div className="joke-container">
        <div className="header">
          <h1 className="title">
            <button 
              className={`history-toggle ${showHistory ? 'active' : ''}`}
              onClick={toggleHistory}
              title={showHistory ? 'Hide History' : 'Show History'}
            >
              <FaHistory className="history-icon" />
            </button>
            <span>😂 Jokes Generator</span>
          </h1>
          <button 
            className="theme-toggle"
            onClick={toggleDarkMode}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <FaSun className="sun-icon" /> : <FaMoon className="moon-icon" />}
          </button>
        </div>
        
        <div className="search-container">
          <form onSubmit={searchJokes} className="search-form">
            <div className="search-input-group">
              <FaSearch className="search-icon" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search for jokes..."
                className="search-input"
                disabled={isLoading}
              />
              {searchTerm && (
                <button 
                  type="button" 
                  onClick={clearSearch}
                  className="clear-search-btn"
                  title="Clear search"
                >
                  ×
                </button>
              )}
              <button 
                type="submit" 
                className="search-submit"
                disabled={!searchTerm.trim() || isLoading}
              >
                {isSearching ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>
        </div>

        <div className="category-selector">
          <div className="category-selector-row">
            <span>Category: </span>
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              disabled={isLoading || showJokeOfTheDay || showSearchResults}
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <button 
            className={`jotd-btn ${showJokeOfTheDay ? 'active' : ''} ${showSearchResults ? 'disabled' : ''}`}
            onClick={toggleJokeOfTheDay}
            title={showJokeOfTheDay ? 'Back to random jokes' : 'Show Joke of the Day'}
            disabled={showSearchResults}
          >
            <FaCalendarAlt className="jotd-icon" />
            {showJokeOfTheDay ? 'Random Jokes' : 'Joke of the Day'}
          </button>
        </div>
        
        <div className={`joke-card ${animationClass}`}>
          <div className="joke-content">
            {isLoading ? (
              <div className="loading-spinner"></div>
            ) : (
              <>
                <h2 className={`joke-setup ${animationClass}`}>
                  {joke.setup}
                </h2>
                {showPunchline && joke.punchline && (
                  <p className={`joke-punchline show ${animationClass}`}>
                    {joke.punchline}
                  </p>
                )}
              </>
            )}
          </div>
          <div className="joke-actions">
            <button 
              className={`action-btn ${isSpeaking ? 'pulse-animation' : ''}`} 
              onClick={toggleSpeak}
              title={isSpeaking ? 'Stop Reading' : 'Read Aloud'}
              style={{
                animation: isSpeaking ? 'pulse 1.5s infinite' : 'none',
                color: isSpeaking ? '#4a90e2' : 'inherit'
              }}
            >
              {isSpeaking ? <FaVolumeMute /> : <FaVolumeUp />}
            </button>
            {!showPunchline && joke.punchline && (
              <>
                <button 
                  className="reveal-btn"
                  onClick={togglePunchline}
                  disabled={isLoading}
                >
                  👇 Reveal Punchline
                </button>
                <div className="share-container">
                  <button 
                    className="share-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowShareOptions(!showShareOptions);
                    }}
                    title="Share this joke"
                  >
                    <FaShare />
                  </button>
                  {showShareOptions && (
                    <div className="share-options">
                      <button onClick={(e) => {
                        e.stopPropagation();
                        shareJoke('twitter');
                      }} title="Share on Twitter">
                        <FaTwitter className="twitter" />
                      </button>
                      <button onClick={(e) => {
                        e.stopPropagation();
                        shareJoke('facebook');
                      }} title="Share on Facebook">
                        <FaFacebook className="facebook" />
                      </button>
                      <button onClick={(e) => {
                        e.stopPropagation();
                        shareJoke('whatsapp');
                      }} title="Share on WhatsApp">
                        <FaWhatsapp className="whatsapp" />
                      </button>
                      <button onClick={(e) => {
                        e.stopPropagation();
                        shareJoke('copy');
                      }} title="Copy link">
                        <FaLink className="link" />
                      </button>
                    </div>
                  )}
                  {copySuccess && <span className="copy-success">{copySuccess}</span>}
                </div>
              </>
            )}
          </div>
        </div>
        
        <div className="joke-stats">
          <span>Jokes viewed: {jokeCount}</span>
          <span>Favorites: {favorites.length}</span>
          <span>Avg. Rating: {getAverageRating()}/5</span>
          {showJokeOfTheDay && <span className="jotd-badge">⭐ Joke of the Day</span>}
          {showSearchResults && (
            <span className="search-results-count">
              Found {searchResults.length} {searchResults.length === 1 ? 'joke' : 'jokes'} for "{searchTerm}"
              <button onClick={clearSearch} className="clear-search-link">(Clear search)</button>
            </span>
          )}
        </div>

        {/* Search Results Sidebar */}
        {showSearchResults && searchResults.length > 0 && (
          <div className="search-results-sidebar">
            <h3>Search Results</h3>
            <div className="search-results-list">
              {searchResults.map((result, index) => (
                <div 
                  key={result.id} 
                  className={`search-result-item ${joke.id === result.id ? 'active' : ''}`}
                  onClick={() => handleSearchResultClick(result)}
                >
                  <span className="result-number">{index + 1}.</span>
                  <span className="result-text">
                    {result.setup}
                    {result.punchline && (
                      <span className="result-punchline"> {result.punchline}</span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rating-container">
          <p>Rate this joke:</p>
          <div className="star-rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className="star"
                onClick={() => rateJoke(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
              >
                {(hoverRating || currentRating) >= star ? (
                  <FaStar className="star-icon filled" />
                ) : (
                  <FaRegStar className="star-icon" />
                )}
              </span>
            ))}
            <span className="rating-text">
              {currentRating ? `You rated this ${currentRating} star${currentRating > 1 ? 's' : ''}` : 'Click to rate'}
            </span>
          </div>
        </div>
        
        <div className="button-group">
          <button 
            className="action-btn new-joke-btn" 
            onClick={getNextJoke}
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="spinner">🌀</span>
            ) : (
              '🎭 Get New Joke'
            )}
          </button>
          
          <button 
            className={`action-btn favorite-btn ${animationClass}`} 
            onClick={toggleFavorite}
            title={favorites.some(fav => fav.id === joke.id) ? 'Remove from Favorites' : 'Add to Favorites'}
            style={{
              animation: favorites.some(fav => fav.id === joke.id) ? 'pulse 2s infinite' : 'none'
            }}
          >
            {favorites.some(fav => fav.id === joke.id) ? (
              <FaStar className="favorite-icon" style={{ color: '#ffd700' }} />
            ) : (
              <FaRegStar />
            )}
          </button> 
          
          <button 
            className="action-btn fav-list-btn"
            onClick={() => setShowFavorites(!showFavorites)}
            title={showFavorites ? 'Hide favorites' : 'Show favorites'}
          >
            {showFavorites ? '📋 Hide Favorites' : '📋 Show Favorites'}
          </button>
        </div>
        
        {showFavorites && favorites.length > 0 && (
          <div className="favorites-panel">
            <h3>⭐ Your Favorite Jokes</h3>
            <div className="favorites-list">
              {favorites.map((fav, index) => (
                <div key={fav.id} className="favorite-item">
                  <p><strong>Joke {index + 1}:</strong> {fav.setup} - {fav.punchline}</p>
                  <div className="favorite-actions">
                    <span className="category-badge">{fav.category || 'Any'}</span>
                    <button 
                      className="remove-fav"
                      onClick={() => setFavorites(favorites.filter(f => f.id !== fav.id))}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <footer className="footer">
          <p>Made with ❤️ | Jokes provided by <a href="https://official-joke-api.appspot.com/" target="_blank" rel="noopener noreferrer">Official Joke API</a></p>
        </footer>
      </div>
      
      {/* History Sidebar */}
      <div className={`history-sidebar ${showHistory ? 'visible' : ''}`}>
        <div className="history-header">
          <h3>Recently Viewed</h3>
          <button 
            className="clear-history-btn"
            onClick={clearHistory}
            disabled={jokeHistory.length === 0}
            title="Clear history"
          >
            Clear All
          </button>
        </div>
        
        {jokeHistory.length === 0 ? (
          <div className="empty-history">
            <p>Your joke history is empty</p>
            <p>View some jokes and they'll appear here</p>
          </div>
        ) : (
          <div className="history-list">
            {jokeHistory.map((item, index) => (
              <div 
                key={`${item.id}-${index}`}
                className={`history-item ${joke.id === item.id ? 'active' : ''}`}
                onClick={() => viewHistoryItem(item)}
              >
                <div className="history-item-content">
                  <p className="history-setup">{item.setup}</p>
                  {item.punchline && (
                    <p className="history-punchline">{item.punchline}</p>
                  )}
                  <div className="history-meta">
                    <span className="history-category">{item.category || 'Any'}</span>
                    <span className="history-time">
                      {new Date(item.viewedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Overlay to close history when clicking outside */}
      {showHistory && (
        <div className="history-overlay" onClick={() => setShowHistory(false)}></div>
      )}
    </div>
  );
}

export default App;
