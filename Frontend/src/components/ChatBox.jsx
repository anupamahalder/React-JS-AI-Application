import { useState } from 'react';
import axios from 'axios';
import "../styles/chat.css";

function ChatBox() {
  const [model, setModel] = useState("gemini");
  const [response, setResponse] = useState("");
  const [query, setQuery] = useState("");
  const [files, setFiles] = useState([]);
  const [fileText, setFileText] = useState("");


  // async function generateAnswer() {
  //   if (!query.trim()) return;
  
  //   try {
  //     setResponse("Generating answer...");

  //     switch (model) {
  //       case "openai":
  //         const OPENAI_API_KEY = import.meta.env.VITE_OPEN_AI_API_KEY;
  //         if (!OPENAI_API_KEY) {
  //           throw new Error("OpenAI API key is not set in environment variables.");
  //         }
  //         var API_URL = "https://api.openai.com/v1/chat/completions";

  //         const res = await axios.post(
  //           "https://api.openai.com/v1/chat/completions",
  //           {
  //             model: "gpt-3.5-turbo",
  //             messages: [
  //               { role: "user", content: query }
  //             ]
  //           },
  //           {
  //             headers: {
  //               "Content-Type": "application/json",
  //               Authorization: `Bearer ${import.meta.env.VITE_OPEN_AI_API_KEY}`
  //             }
  //           }
  //         );
          
  //         const answer = res.data.choices[0].message.content;
  //         setResponse(answer);
  //         return;          
  //         break;
  
  //       case "gemini":
  //         const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
  //         if (!GEMINI_API_KEY) {
  //           throw new Error("Gemini API key is not set in environment variables.");
  //         }
  //         var API_URL = GEMINI_API_KEY;
  //         break;
  
  //       default:
  //         throw new Error("Unsupported model selected.");
  //     }

  //     const finalPrompt = `
  //       You are given a document. Use it to answer the question.

  //       DOCUMENT:
  //       ${fileText || "No document provided."}

  //       QUESTION:
  //       ${query}

  //       Answer clearly based only on the document.
  //       `;
  
  //     console.log("Sending request to URL:", API_URL);
  
  //     const res = await axios.post(
  //       API_URL,
  //       {
  //         contents: [
  //           {
  //             parts: [{ text: finalPrompt }]
  //           }
  //         ]
  //       },
  //       {
  //         headers: { "Content-Type": "application/json" }
  //       }
  //     );
  
  //     const answer = res.data.candidates[0].content.parts[0].text;
  
  //     setResponse(answer);
  
  //   } catch (error) {
  //     console.error(error);
  //     setResponse("Error generating answer: " + (error.response?.data?.error?.message || error.message));
  //   }
  // }
  
  async function generateAnswer() {
    if (!query.trim()) return;
  
    try {
      setResponse("Generating answer...");
  
      const hasFile = fileText && fileText.trim().length > 0;
  
      // Decide prompt
      let finalPrompt = query;
  
      if (hasFile) {
        finalPrompt = `
  You are given a document. Answer the question ONLY using the document.
  
  DOCUMENT:
  ${fileText}
  
  QUESTION:
  ${query}
  `;
      }
  
      // ---------------- OPENAI ----------------
      if (model === "openai") {
        const OPENAI_API_KEY = import.meta.env.VITE_OPEN_AI_API_KEY;
        if (!OPENAI_API_KEY) throw new Error("OpenAI API key missing");
  
        const res = await axios.post(
          "https://api.openai.com/v1/chat/completions",
          {
            model: "gpt-3.5-turbo",
            messages: [
              { role: "user", content: finalPrompt }
            ]
          },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${OPENAI_API_KEY}`
            }
          }
        );
  
        setResponse(res.data.choices[0].message.content);
        return;
      }
  
      // ---------------- GEMINI ----------------
      if (model === "gemini") {
        const GEMINI_API = import.meta.env.VITE_GEMINI_API;
        // if (!GEMINI_API_KEY) throw new Error("Gemini API key missing");
  
        const API_URL = GEMINI_API;
  
        const res = await axios.post(
          API_URL,
          {
            contents: [
              {
                parts: [{ text: finalPrompt }]
              }
            ]
          },
          {
            headers: { "Content-Type": "application/json" }
          }
        );
  
        setResponse(res.data.candidates[0].content.parts[0].text);
        return;
      }
  
    } catch (error) {
      console.error(error);
      setResponse(
        "Error generating answer: " +
        (error.response?.data?.error?.message || error.message)
      );
    }
  }
  
  async function handleFileUpload(e) {
    const uploadedFiles = Array.from(e.target.files);
    setFiles(uploadedFiles);
  
    let combinedText = "";
  
    for (const file of uploadedFiles) {
      const text = await readFile(file);
      combinedText += `\n\n--- ${file.name} ---\n${text}`;
    }
  
    setFileText(combinedText);
  }

  function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;

    if (file.type === "application/pdf") {
      resolve("PDF reading not supported in frontend yet.");
    } else {
      reader.readAsText(file);
    }
  });
}


  return (
    <div className='main-container'>
      <div className="chat-container">
        <div>
          <h2 className='chatbox-title'>LLM PLAYGROUND</h2>
          <div className='chat-box'>
            {/* Div for taking input  */}
            <div>
              <textarea className='text-area' id='input-text-area' rows="10" cols="80" value={query} onChange={(e) => setQuery(e.target.value)} placeholder='Enter your query here..'></textarea>
            </div>
            
            {/* Div for model selection, upload files and send button */}
            <div className='button-container'>
              <div>
                <select name="Select the Model" id="" className='options-dropdown' value={model} onChange={(e) => setModel(e.target.value)}>
                  <option value="gemini">Gemini 3 Flash</option>
                  <option value="openai">OpenAI GPT</option>
                </select>
              </div>
              {/* iput files  */}
              <div className="file-upload-wrapper">
                <label className="file-upload-label">
                  Upload Files
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="file-input"
                  />
                </label>
              </div>
              <div>
                <button className='button' onClick={generateAnswer}>Generate Answer</button>
              </div>
            </div>
            {/* SHOW FILES */}
            {files.length > 0 && (
              <div className="file-list-container">
                <p className="file-list-title">Uploaded Files:</p>
                <div className="file-list-scroll">
                  {files.map((file, index) => (
                    <div className="file-item" key={index}>
                      📄 {file.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Div for showing response  */}
            <div>
              <textarea className='text-area' id='output-text-area' rows="20" cols="80" value={response} readOnly></textarea>
            </div>
            {/* Reset button  */}
            <div className='reset-button-container'>
            <button className='button' onClick={()=>{setFiles([]); setFileText("");}}>Reset Uploaded Files</button>
                <button className='button' onClick={()=>setQuery("")}>Reset Query</button>
                <button className='button' onClick={()=>setResponse("")}>Reset Response</button>
              </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatBox;
