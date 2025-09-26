import React, { useState } from 'react';
import axios from 'axios';

export default function App() {
  const [image, setImage] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const send = async () => {
    if (!image && !question) return alert('Upload an image or type a question');
    const form = new FormData();
    if (image) form.append('image', image);
    form.append('question', question);
    try {
      const res = await axios.post('http://localhost:4000/api/ask', form,
        { headers: { 'Content-Type': 'multipart/form-data' } });
      setAnswer(res.data.answer);
    } catch (err) {
      console.error(err);
      alert('Error: ' + (err.response?.data?.error || err.message));
    }
  };

  const containerStyle = {
    backgroundColor: 'black',
    color: 'white',
    border: '3px solid red',
    padding: '20px',
    borderRadius: '8px',
    maxWidth: '600px',
    margin: '40px auto',
    fontFamily: 'monospace',
    textAlign: 'center'
  };

  const inputStyle = {
    backgroundColor: 'black',
    color: 'white',
    border: '2px solid red',
    borderRadius: '4px',
    padding: '6px',
    margin: '10px 0',
    width: '100%'
  };

  const buttonStyle = {
    backgroundColor: 'black',
    color: 'white',
    border: '2px solid red',
    borderRadius: '4px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontWeight: 'bold',
    marginTop: '10px'
  };

  const preStyle = {
    backgroundColor: 'black',
    color: 'white',
    border: '2px solid red',
    borderRadius: '4px',
    padding: '10px',
    whiteSpace: 'pre-wrap',
    textAlign: 'left',
    marginTop: '20px'
  };

  return (
    <div style={containerStyle}>
      <h1>Cheat-AI</h1>
      <input type="file" accept="image/*" style={inputStyle} onChange={e => setImage(e.target.files[0])} />
      <textarea
        rows="3"
        style={inputStyle}
        placeholder="Type your question"
        value={question}
        onChange={e => setQuestion(e.target.value)}
      />
      <button style={buttonStyle} onClick={send}>Ask</button>
      {answer && <pre style={preStyle}>{answer}</pre>}
    </div>
  );
}
