import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, User, Sparkles } from 'lucide-react'
import './App.css'

function App() {
  const [characters, setCharacters] = useState([])
  const [selectedCharacter, setSelectedCharacter] = useState('')
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Fetch characters on load
  useEffect(() => {
    const fetchCharacters = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000'
        const response = await axios.get(`${apiUrl}/characters`)
        const charList = response.data.characters
        setCharacters(charList)
        if (charList.length > 0) {
          handleCharacterChange(charList[0])
        }
      } catch (error) {
        console.error("Failed to fetch characters:", error)
      }
    }
    fetchCharacters()
  }, [])

  const handleCharacterChange = (character) => {
    setSelectedCharacter(character)
    setMessages([
      {
        id: Date.now(),
        sender: 'bot',
        text: `Konnichiwa! I'm your ${character} anime companion. What's on your mind?`,
        trait: character
      }
    ])
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: input
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000'
      const response = await axios.post(`${apiUrl}/chat`, {
        message: userMessage.text,
        trait: selectedCharacter
      })

      const botMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: response.data.dialogue,
        trait: response.data.trait // Should match selectedCharacter
      }

      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      console.error("Error:", error)
      const errorMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: "Gomen ne! I couldn't reach the server.",
        trait: 'System'
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="app-container">
      <header className="chat-header">
        <div className="bot-avatar">
          <Bot size={28} color="white" />
        </div>
        <div className="header-info">
          <h1>Anime Waifu Bot</h1>
          <div className="status-container">
            <p><span className="status-dot"></span> Online</p>
          </div>
        </div>

        <div className="character-selector">
          <select
            value={selectedCharacter}
            onChange={(e) => handleCharacterChange(e.target.value)}
            className="character-dropdown"
          >
            {characters.map(char => (
              <option key={char} value={char}>{char.toUpperCase()}</option>
            ))}
          </select>
        </div>
      </header>

      <div className="chat-messages">
        <AnimatePresence mode="popLayout">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
              className={`message-wrapper ${msg.sender}`}
            >
              <div className="message-avatar">
                {msg.sender === 'bot' ? <Sparkles size={18} color="white" /> : <User size={18} color="white" />}
              </div>
              <div className="message-content">
                {msg.sender === 'bot' && msg.trait && (
                  <span className="trait-badge">{msg.trait}</span>
                )}
                <p>{msg.text}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="message-wrapper bot"
          >
            <div className="message-avatar">
              <Sparkles size={18} color="white" />
            </div>
            <div className="message-content" style={{ padding: '12px 20px', minWidth: '60px' }}>
              <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut" }}
                  style={{ width: 6, height: 6, background: 'white', borderRadius: '50%' }}
                />
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 0.6, delay: 0.2, ease: "easeInOut" }}
                  style={{ width: 6, height: 6, background: 'white', borderRadius: '50%' }}
                />
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 0.6, delay: 0.4, ease: "easeInOut" }}
                  style={{ width: 6, height: 6, background: 'white', borderRadius: '50%' }}
                />
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="input-area" onSubmit={handleSend}>
        <input
          type="text"
          className="chat-input"
          placeholder={`Chat with ${selectedCharacter}...`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
        />
        <button type="submit" className="send-btn" disabled={isLoading || !input.trim()}>
          <Send size={20} />
        </button>
      </form>
    </div>
  )
}

export default App
