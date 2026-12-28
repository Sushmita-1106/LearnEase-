import './App.css'
import {useState} from 'react'

function App() {
  const[selectedFile,setSelectedFile]=useState(null)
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
  })
  .catch((error) => {
    alert('Upload failed!')
    console.log(error)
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
    </div>
  )
}

export default App