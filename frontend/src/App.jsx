import './App.css'
import {useState} from 'react'

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [extractedText, setExtractedText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasFetched, setHasFetched] = useState(false)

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

      {loading && <p>Loading extracted text...</p>}

      {error && <p>{error}</p>}

      {hasFetched && !loading && !error && !extractedText.trim() && (
        <p>No extracted text found.</p>
      )}

      {extractedText && (
        <pre style={{ whiteSpace: 'pre-wrap' }}>{extractedText}</pre>
      )}
    </div>
  )
}

export default App