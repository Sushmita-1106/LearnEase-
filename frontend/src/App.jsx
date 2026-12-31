import './App.css'
import {useState} from 'react'

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [extractedText, setExtractedText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasFetched, setHasFetched] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(-1)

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

      {loading && <p>Loading extracted text...</p>}

      {error && <p>{error}</p>}

      {hasFetched && !loading && !error && !extractedText.trim() && (
        <p>No extracted text found.</p>
      )}

      {sentences.length > 0 && (
        <div style={{ whiteSpace: 'pre-wrap' }}>
          {sentences.map((sentence, index) => (
            <span
              key={index}
              style={{
                backgroundColor: index === currentIndex ? 'yellow' : 'transparent',
                color: index === currentIndex ? 'black' : 'inherit'
              }}
            >
              {sentence}{' '}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export default App