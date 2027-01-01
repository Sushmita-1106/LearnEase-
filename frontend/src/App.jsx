import './App.css'
import {useState} from 'react'

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [extractedText, setExtractedText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasFetched, setHasFetched] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(-1)
  const [question, setQuestion] = useState('')
  const [aiAnswer, setAiAnswer] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [listening, setListening] = useState(false)
  const [fontSize, setFontSize] = useState(18)
  const [lineSpacing, setLineSpacing] = useState(1.8)

  const sentences = extractedText
    ? extractedText.split(/(?<=[।.!?])\s+/).filter((s) => s.trim())
    : []

  function handleUpload(){
    if (!selectedFile) {
    alert('Please select a PDF first!')
    return
  }


    const formData = new FormData()

    formData.append('file', selectedFile)

    fetch('http://127.0.0.1:8000/upload-pdf', {
  method: 'POST',
  body: formData
})
  .then((response) => response.json())
  .then((data) => {
    alert(data.message)
    setExtractedText(data.text || '')
    setHasFetched(true)
  })
  .catch((error) => {
    alert('Upload failed!')
    console.log(error)
  })

  }

  function handleGetText() {
    setLoading(true)
    setError('')
    setHasFetched(false)

    fetch('http://127.0.0.1:8000/get-text')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`)
        }
        return response.json()
      })
      .then((data) => {
        setExtractedText(data.text || '')
        setHasFetched(true)
      })
      .catch((err) => {
        setExtractedText('')
        setError('Failed to fetch extracted text. Make sure the backend is running.')
        console.log(err)
      })
      .finally(() => {
        setLoading(false)
      })
  }

  function speakSentence(index) {
    if (index >= sentences.length) {
      setCurrentIndex(-1)
      return
    }

    setCurrentIndex(index)

    const utterance = new SpeechSynthesisUtterance(sentences[index])
    utterance.lang = 'hi-IN'
    utterance.rate = 1

    utterance.onend = () => {
      speakSentence(index + 1)
    }

    window.speechSynthesis.speak(utterance)
  }

  function handleSpeak() {
    if (sentences.length === 0) return

    window.speechSynthesis.cancel()
    speakSentence(0)
  }

  function handlePause() {
    window.speechSynthesis.pause()
  }

  function handleResume() {
    window.speechSynthesis.resume()
  }

  function handleStop() {
    window.speechSynthesis.cancel()
    setCurrentIndex(-1)
  }

  function speakText(text) {
    if (!text) return
    window.speechSynthesis.cancel()
    setCurrentIndex(-1)

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'hi-IN'
    utterance.rate = 1
    window.speechSynthesis.speak(utterance)
  }

  function handleAskAI(customQuestion) {
    const finalQuestion = (customQuestion ?? question).trim()
    if (!finalQuestion) return

    setAiLoading(true)
    setAiError('')
    setAiAnswer('')

    fetch('http://127.0.0.1:8000/ask-ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: finalQuestion })
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`)
        }
        return response.json()
      })
      .then((data) => {
        if (data.error) {
          setAiError(data.error)
          return
        }
        const answer = data.answer || ''
        setAiAnswer(answer)
        speakText(answer)
      })
      .catch((err) => {
        setAiError('Failed to get answer from AI. Make sure the backend is running.')
        console.log(err)
      })
      .finally(() => {
        setAiLoading(false)
      })
  }

  function handleVoiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setAiError('Voice input is not supported in this browser. Try Chrome or Edge.')
      return
    }

    setAiError('')
    const recognition = new SpeechRecognition()
    recognition.lang = 'hi-IN'
    recognition.interimResults = false

    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)
    recognition.onerror = (event) => {
      setListening(false)
      setAiError(`Voice error: ${event.error}`)
    }
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setQuestion(transcript)
      handleAskAI(transcript)
    }

    recognition.start()
  }

  return (
    <div>
      <h1>LearnEase</h1>
      <p>अपनी Hindi PDF अपलोड करें।</p>

      <input
      
        type="file" 
        accept=".pdf" 
        onChange={(event)=>setSelectedFile(event.target.files[0])}
      />
      {selectedFile && <p>Selected:{selectedFile.name}</p>}

      <button onClick={handleUpload}> 
        Upload PDF
      </button>

      <hr />

      <button onClick={handleGetText} disabled={loading}>
        {loading ? 'Loading...' : 'Get Extracted Text'}
      </button>

      <button onClick={handleSpeak} disabled={!extractedText}>
        Listen
      </button>

      <button onClick={handlePause} disabled={!extractedText}>
        Pause
      </button>

      <button onClick={handleResume} disabled={!extractedText}>
        Resume
      </button>

      <button onClick={handleStop} disabled={!extractedText}>
        Stop
      </button>

      <button onClick={() => setFontSize((size) => Math.max(14, size - 2))}>
        A-
      </button>

      <button onClick={() => setFontSize((size) => Math.min(32, size + 2))}>
        A+
      </button>

      <button onClick={() => setLineSpacing((s) => Math.max(1.2, Number((s - 0.2).toFixed(1))))}>
        Spacing -
      </button>

      <button onClick={() => setLineSpacing((s) => Math.min(2.8, Number((s + 0.2).toFixed(1))))}>
        Spacing +
      </button>

      {loading && <p>Loading extracted text...</p>}

      {error && <p>{error}</p>}

      {hasFetched && !loading && !error && !extractedText.trim() && (
        <p>No extracted text found.</p>
      )}

      {sentences.length > 0 && (
        <div style={{ whiteSpace: 'pre-wrap', fontSize: `${fontSize}px`, lineHeight: lineSpacing }}>
          {sentences.map((sentence, index) => (
            <span
              key={index}
              onClick={() => {
                window.speechSynthesis.cancel()
                speakSentence(index)
              }}
              style={{
                cursor: 'pointer',
                backgroundColor: index === currentIndex ? 'yellow' : 'transparent',
                color: index === currentIndex ? 'black' : 'inherit'
              }}
            >
              {sentence}{' '}
            </span>
          ))}
        </div>
      )}

      <hr />

      <h2>Ask AI Doubt</h2>
      <div>
        <button
          onClick={() => handleAskAI('इस पाठ का 3 से 5 सरल बिंदुओं में हिंदी में सारांश दें।')}
          disabled={aiLoading || !extractedText}
        >
          Summarize
        </button>
        <button
          onClick={() => handleAskAI('इस पाठ को बहुत आसान और सरल हिंदी में समझाएं ताकि एक छोटा छात्र भी समझ सके।')}
          disabled={aiLoading || !extractedText}
        >
          Simplify
        </button>
        <button
          onClick={() => handleAskAI('इस पाठ के आधार पर 3 आसान अभ्यास प्रश्न हिंदी में बनाएं।')}
          disabled={aiLoading || !extractedText}
        >
          Quiz Me
        </button>
      </div>
      <input
        type="text"
        placeholder="अपना सवाल लिखें या बोलें..."
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
      />
      <button onClick={() => handleAskAI()} disabled={aiLoading || !question.trim()}>
        {aiLoading ? 'Thinking...' : 'Ask AI'}
      </button>
      <button onClick={handleVoiceInput} disabled={listening || aiLoading}>
        {listening ? 'Listening...' : 'Ask by Voice'}
      </button>

      {aiLoading && <p>Getting answer from AI...</p>}
      {aiError && <p>{aiError}</p>}

      {aiAnswer && (
        <div>
          <button onClick={() => speakText(aiAnswer)}>Read Answer Aloud</button>
          <button onClick={handleStop}>Stop Voice</button>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{aiAnswer}</pre>
        </div>
      )}
    </div>
  )
}

export default App