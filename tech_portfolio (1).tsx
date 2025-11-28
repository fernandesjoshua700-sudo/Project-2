import React, { useState, useEffect, useRef } from 'react';
import { Code, Music, Gamepad2, Github, Linkedin, Mail, Upload } from 'lucide-react';

export default function TechPortfolio() {
  const [score, setScore] = useState(0);
  const [gameActive, setGameActive] = useState(false);
  const [targets, setTargets] = useState([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [particles, setParticles] = useState([]);
  const audioContextRef = useRef(null);
  const oscillatorRef = useRef(null);
  const gainNodeRef = useRef(null);
  const fileInputRef = useRef(null);

  // Generate animated particles
  useEffect(() => {
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: (Math.random() - 0.5) * 0.5,
      delay: Math.random() * 5
    }));
    setParticles(newParticles);
  }, []);

  // Background music using Web Audio API
  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      gainNodeRef.current = audioContextRef.current.createGain();
      gainNodeRef.current.gain.value = 0.1;
      gainNodeRef.current.connect(audioContextRef.current.destination);
    }
  };

  const playBackgroundMusic = () => {
    initAudio();
    if (oscillatorRef.current) return;

    const notes = [262, 294, 330, 349, 392, 440, 494, 523];
    let noteIndex = 0;

    const playNote = () => {
      if (oscillatorRef.current) {
        oscillatorRef.current.stop();
      }
      
      oscillatorRef.current = audioContextRef.current.createOscillator();
      oscillatorRef.current.type = 'sine';
      oscillatorRef.current.frequency.value = notes[noteIndex];
      oscillatorRef.current.connect(gainNodeRef.current);
      oscillatorRef.current.start();
      
      noteIndex = (noteIndex + 1) % notes.length;
      
      setTimeout(() => {
        if (oscillatorRef.current && musicPlaying) {
          oscillatorRef.current.stop();
          setTimeout(playNote, 100);
        }
      }, 400);
    };

    playNote();
  };

  const stopBackgroundMusic = () => {
    if (oscillatorRef.current) {
      oscillatorRef.current.stop();
      oscillatorRef.current = null;
    }
  };

  useEffect(() => {
    if (musicPlaying) {
      playBackgroundMusic();
    } else {
      stopBackgroundMusic();
    }
    return () => stopBackgroundMusic();
  }, [musicPlaying]);

  // Photo upload handler
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setProfilePhoto(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Game logic
  useEffect(() => {
    if (gameActive && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      setGameActive(false);
      setTargets([]);
    }
  }, [gameActive, timeLeft]);

  useEffect(() => {
    if (gameActive) {
      const interval = setInterval(() => {
        const newTarget = {
          id: Date.now(),
          x: Math.random() * 80 + 5,
          y: Math.random() * 70 + 5,
          type: ['bug', 'virus', 'malware'][Math.floor(Math.random() * 3)]
        };
        setTargets(prev => [...prev, newTarget]);
        setTimeout(() => {
          setTargets(prev => prev.filter(t => t.id !== newTarget.id));
        }, 2000);
      }, 800);
      return () => clearInterval(interval);
    }
  }, [gameActive]);

  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setGameActive(true);
    setTargets([]);
  };

  const hitTarget = (id) => {
    setScore(score + 10);
    setTargets(targets.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 text-white relative overflow-hidden">
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map(particle => (
          <div
            key={particle.id}
            className="absolute rounded-full bg-white opacity-30 animate-pulse"
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              animation: `float ${5 + particle.delay}s ease-in-out infinite`,
              animationDelay: `${particle.delay}s`
            }}
          />
        ))}
      </div>

      {/* Floating shapes */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob" />
      <div className="absolute top-40 right-10 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000" />
      <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000" />

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-20px) translateX(10px); }
        }
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>

      {/* Music Toggle */}
      <button
        onClick={() => setMusicPlaying(!musicPlaying)}
        className="fixed top-4 right-4 z-50 bg-white bg-opacity-20 backdrop-blur-md hover:bg-opacity-30 p-3 rounded-full shadow-lg transition-all"
      >
        <Music className={musicPlaying ? 'animate-pulse' : ''} size={24} />
      </button>

      {/* Content */}
      <div className="container mx-auto px-6 py-16 relative z-10">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="mb-8 flex justify-center">
            <div className="relative group">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt="Joshua"
                  className="w-48 h-48 rounded-full object-cover shadow-2xl border-4 border-white"
                />
              ) : (
                <div className="w-48 h-48 rounded-full bg-gradient-to-r from-blue-400 to-purple-600 flex items-center justify-center text-6xl font-bold shadow-2xl border-4 border-white">
                  J
                </div>
              )}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-2 right-2 bg-white text-purple-600 p-3 rounded-full shadow-lg hover:scale-110 transition-transform"
              >
                <Upload size={20} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>
          </div>
          <h1 className="text-7xl font-bold mb-4 text-white drop-shadow-lg">
            Joshua
          </h1>
          <p className="text-3xl text-white drop-shadow-md mb-8">Aspiring Developer</p>
          
          <div className="flex justify-center gap-4 mb-8">
            <a href="#" className="bg-white bg-opacity-20 backdrop-blur-md hover:bg-opacity-30 p-3 rounded-full transition-all shadow-lg">
              <Github size={24} />
            </a>
            <a href="#" className="bg-white bg-opacity-20 backdrop-blur-md hover:bg-opacity-30 p-3 rounded-full transition-all shadow-lg">
              <Linkedin size={24} />
            </a>
            <a href="#" className="bg-white bg-opacity-20 backdrop-blur-md hover:bg-opacity-30 p-3 rounded-full transition-all shadow-lg">
              <Mail size={24} />
            </a>
          </div>
        </div>

        {/* Skills Section */}
        <div className="max-w-4xl mx-auto mb-16">
          <h2 className="text-5xl font-bold mb-8 text-center flex items-center justify-center gap-3 text-white drop-shadow-lg">
            <Code size={40} />
            Technical Skills
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {['CSS', 'Java', 'Python'].map((skill) => (
              <div key={skill} className="bg-white bg-opacity-20 backdrop-blur-md p-8 rounded-xl shadow-xl border-2 border-white hover:scale-105 transition-all hover:bg-opacity-30">
                <h3 className="text-3xl font-bold text-center text-white drop-shadow-md">{skill}</h3>
              </div>
            ))}
          </div>
        </div>

        {/* Game Section */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-5xl font-bold mb-8 text-center flex items-center justify-center gap-3 text-white drop-shadow-lg">
            <Gamepad2 size={40} />
            Bug Buster Game
          </h2>
          
          <div className="bg-white bg-opacity-20 backdrop-blur-md p-8 rounded-xl shadow-xl border-2 border-white">
            <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
              <div className="text-2xl font-bold text-white">Score: <span className="text-yellow-300">{score}</span></div>
              <div className="text-2xl font-bold text-white">Time: <span className="text-yellow-300">{timeLeft}s</span></div>
              <button
                onClick={startGame}
                disabled={gameActive}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 px-6 py-3 rounded-lg font-bold disabled:opacity-50 transition-all shadow-lg"
              >
                {gameActive ? 'Playing...' : 'Start Game'}
              </button>
            </div>

            <div className="relative w-full h-96 bg-gradient-to-br from-purple-900 to-indigo-900 rounded-lg border-4 border-white overflow-hidden">
              {!gameActive && timeLeft === 30 && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-2xl text-white drop-shadow-lg">Click Start Game to hunt bugs!</p>
                </div>
              )}
              
              {gameActive && targets.map(target => (
                <button
                  key={target.id}
                  onClick={() => hitTarget(target.id)}
                  className="absolute w-16 h-16 bg-red-500 rounded-full flex items-center justify-center text-3xl hover:scale-110 transition-transform cursor-pointer animate-pulse shadow-lg"
                  style={{ left: `${target.x}%`, top: `${target.y}%` }}
                >
                  🐛
                </button>
              ))}

              {!gameActive && timeLeft === 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75">
                  <div className="text-center">
                    <p className="text-4xl font-bold mb-4">Game Over!</p>
                    <p className="text-2xl text-yellow-300">Final Score: {score}</p>
                  </div>
                </div>
              )}
            </div>

            <p className="text-center mt-4 text-white drop-shadow-md">
              Click the bugs before they escape! Each bug is worth 10 points.
            </p>
          </div>
        </div>

        {/* Projects Section */}
        <div className="max-w-4xl mx-auto mt-16">
          <h2 className="text-5xl font-bold mb-8 text-center text-white drop-shadow-lg">Projects</h2>
          <div className="bg-white bg-opacity-20 backdrop-blur-md p-12 rounded-xl shadow-xl border-2 border-white text-center">
            <p className="text-2xl text-white drop-shadow-md">More projects coming soon...</p>
            <p className="text-lg text-white text-opacity-80 mt-4">Currently learning and building exciting things!</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center py-8 text-white border-t border-white border-opacity-30 relative z-10">
        <p>&copy; 2025 Joshua. All rights reserved.</p>
      </footer>
    </div>
  );
}