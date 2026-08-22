import { useState } from "react";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
} from "docx";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

const ALLOWED_TYPES = [
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/mp4",
  "audio/x-m4a",
  "audio/webm",
];

const MAX_FILE_SIZE = 25 * 1024 * 1024;

function App() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const validateFile = (selectedFile) => {
    if (!selectedFile) return "Please select an audio file.";

    const extension = selectedFile.name.split(".").pop().toLowerCase();
    const allowedExtensions = ["mp3", "wav", "m4a", "webm"];

    if (
      !ALLOWED_TYPES.includes(selectedFile.type) &&
      !allowedExtensions.includes(extension)
    ) {
      return "Please upload an MP3, WAV, M4A, or WebM audio file.";
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      return "File is too large. Maximum size is 25 MB.";
    }

    return "";
  };

  const selectFile = (selectedFile) => {
    const validationError = validateFile(selectedFile);

    if (validationError) {
      setFile(null);
      setError(validationError);
      return;
    }

    setFile(selectedFile);
    setError("");
    setResult(null);
  };

  const handleFileChange = (event) => {
    selectFile(event.target.files[0]);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);

    const droppedFile = event.dataTransfer.files[0];
    selectFile(droppedFile);
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please select an audio file first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_URL}/process-meeting`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        let message = "Meeting processing failed.";

        try {
          const errorData = await response.json();
          message = errorData.detail || message;
        } catch {
          // Keep default message.
        }

        throw new Error(message);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the meeting analysis service."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetMeeting = () => {
    setFile(null);
    setResult(null);
    setError("");
  };

  const downloadReport = async () => {
  if (!result) return;

  const analysis = result.analysis;

  const children = [];

  // Title
  children.push(
    new Paragraph({
      text: "Meeting Intelligence Report",
      heading: HeadingLevel.TITLE,
      spacing: {
        after: 100,
      },
    })
  );

  // File information
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: "Meeting: ",
          bold: true,
        }),
        new TextRun(result.filename),
      ],
      spacing: {
        after: 300,
      },
    })
  );

  // Executive Summary
  children.push(
    new Paragraph({
      text: "Executive Summary",
      heading: HeadingLevel.HEADING_1,
    })
  );

  children.push(
    new Paragraph({
      text: analysis.summary,
      spacing: {
        after: 300,
      },
    })
  );

  // Key Decisions
  children.push(
    new Paragraph({
      text: "Key Decisions",
      heading: HeadingLevel.HEADING_1,
    })
  );

  if (analysis.key_decisions.length > 0) {
    analysis.key_decisions.forEach((decision) => {
      children.push(
        new Paragraph({
          text: decision,
          bullet: {
            level: 0,
          },
        })
      );
    });
  } else {
    children.push(
      new Paragraph({
        text: "No explicit decisions were identified.",
        italics: true,
      })
    );
  }

  // Action Items
  children.push(
    new Paragraph({
      text: "Action Items",
      heading: HeadingLevel.HEADING_1,
      spacing: {
        before: 300,
      },
    })
  );

  if (analysis.action_items.length > 0) {
    const headerRow = new TableRow({
      children: [
        new TableCell({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: "Task",
                  bold: true,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: "Owner",
                  bold: true,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: "Deadline",
                  bold: true,
                }),
              ],
            }),
          ],
        }),
      ],
    });

    const actionRows = analysis.action_items.map(
      (item) =>
        new TableRow({
          children: [
            new TableCell({
              children: [
                new Paragraph({
                  text: item.task,
                }),
              ],
            }),
            new TableCell({
              children: [
                new Paragraph({
                  text: item.owner || "Not specified",
                }),
              ],
            }),
            new TableCell({
              children: [
                new Paragraph({
                  text: item.deadline || "Not specified",
                }),
              ],
            }),
          ],
        })
    );

    children.push(
      new Table({
        width: {
          size: 100,
          type: WidthType.PERCENTAGE,
        },
        rows: [headerRow, ...actionRows],
        borders: {
          top: {
            style: BorderStyle.SINGLE,
            size: 1,
            color: "D9D9D9",
          },
          bottom: {
            style: BorderStyle.SINGLE,
            size: 1,
            color: "D9D9D9",
          },
          left: {
            style: BorderStyle.SINGLE,
            size: 1,
            color: "D9D9D9",
          },
          right: {
            style: BorderStyle.SINGLE,
            size: 1,
            color: "D9D9D9",
          },
          insideHorizontal: {
            style: BorderStyle.SINGLE,
            size: 1,
            color: "E5E5E5",
          },
          insideVertical: {
            style: BorderStyle.SINGLE,
            size: 1,
            color: "E5E5E5",
          },
        },
      })
    );
  } else {
    children.push(
      new Paragraph({
        text: "No action items were identified.",
        italics: true,
      })
    );
  }

  // Discussion Points
  children.push(
    new Paragraph({
      text: "Discussion Points",
      heading: HeadingLevel.HEADING_1,
      spacing: {
        before: 300,
      },
    })
  );

  if (analysis.discussion_points.length > 0) {
    analysis.discussion_points.forEach((point) => {
      children.push(
        new Paragraph({
          text: point,
          bullet: {
            level: 0,
          },
        })
      );
    });
  } else {
    children.push(
      new Paragraph({
        text: "No discussion points were identified.",
        italics: true,
      })
    );
  }

  // Unresolved Issues
  children.push(
    new Paragraph({
      text: "Unresolved Issues",
      heading: HeadingLevel.HEADING_1,
      spacing: {
        before: 300,
      },
    })
  );

  if (analysis.unresolved_issues.length > 0) {
    analysis.unresolved_issues.forEach((issue) => {
      children.push(
        new Paragraph({
          text: issue,
          bullet: {
            level: 0,
          },
        })
      );
    });
  } else {
    children.push(
      new Paragraph({
        text: "No unresolved issues were identified.",
        italics: true,
      })
    );
  }

  // Transcript
  children.push(
    new Paragraph({
      text: "Full Transcript",
      heading: HeadingLevel.HEADING_1,
      spacing: {
        before: 300,
      },
    })
  );

  children.push(
    new Paragraph({
      text: result.transcript,
    })
  );

  const wordDocument = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

 const blob = await Packer.toBlob(wordDocument);

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `meeting-report-${result.filename
    .replace(/\.[^/.]+$/, "")
    .replace(/\s+/g, "-")}.docx`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">M</div>
          <span>Meeting Notes</span>
        </div>

        <div className="topbar-right">
          <span className="status-dot"></span>
          <span>AI meeting workspace</span>
        </div>
      </header>

      <main className="main-content">
        {!result ? (
          <section className="upload-page">
            <div className="intro">
              <span className="eyebrow">MEETING INTELLIGENCE</span>

              <h1>
                Turn conversations into
                <br />
                <em>clear next steps.</em>
              </h1>

              <p>
                Upload a meeting recording and get a concise summary,
                decisions, action items, and the full transcript.
              </p>
            </div>

            <div className="upload-panel">
              <input
                id="audio-upload"
                type="file"
                accept=".mp3,.wav,.m4a,.webm,audio/*"
                onChange={handleFileChange}
                hidden
              />

              <label
                htmlFor="audio-upload"
                className={`drop-zone ${dragActive ? "drag-active" : ""}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
              >
                <div className="upload-symbol">
                  <span>↑</span>
                </div>

                {file ? (
                  <>
                    <strong>{file.name}</strong>
                    <span>
                      {(file.size / (1024 * 1024)).toFixed(1)} MB · Ready
                      to analyze
                    </span>
                  </>
                ) : (
                  <>
                    <strong>Drop your meeting recording here</strong>
                    <span>or click to choose a file</span>
                  </>
                )}
              </label>

              <div className="upload-footer">
                <span>MP3, WAV, M4A or WebM · Maximum 25 MB</span>

                <button
                  className="analyze-button"
                  onClick={handleAnalyze}
                  disabled={!file || loading}
                >
                  {loading ? (
                    <>
                      <span className="button-spinner"></span>
                      Processing...
                    </>
                  ) : (
                    <>
                      Analyze meeting
                      <span>→</span>
                    </>
                  )}
                </button>
              </div>

              {loading && (
                <div className="processing-panel">
                  <div className="processing-title">
                    <span className="processing-spinner"></span>
                    Processing your meeting
                  </div>

                  <div className="processing-steps">
                    <div className="processing-step active">
                      <span>1</span>
                      Transcribing audio
                    </div>

                    <div className="processing-step">
                      <span>2</span>
                      Extracting insights
                    </div>

                    <div className="processing-step">
                      <span>3</span>
                      Preparing report
                    </div>
                  </div>
                </div>
              )}

              {error && <div className="error-message">{error}</div>}
            </div>

            <div className="feature-row">
              <div>
                <strong>Accurate transcript</strong>
                <span>Speech converted into searchable text.</span>
              </div>

              <div>
                <strong>Action-oriented</strong>
                <span>Decisions, owners and deadlines extracted.</span>
              </div>

              <div>
                <strong>Structured output</strong>
                <span>Everything organized in one meeting report.</span>
              </div>
            </div>
          </section>
        ) : (
          <section className="results-page">
            <div className="results-topbar">
              <div>
                <button className="back-button" onClick={resetMeeting}>
                  ← New meeting
                </button>

                <div className="results-title-row"> <div>
                  <span className="eyebrow">MEETING ANALYSIS</span>
                    <h1>Meeting overview</h1>
                      <p>{result.filename}</p>
                </div>

                <button className="download-button" onClick={downloadReport}>
  ↓ Export to Word
</button>
              </div>
              </div>
            </div>

            <div className="results-layout">
              <div className="results-main">
                <section className="result-section summary-section">
                  <div className="section-heading">
                    <span className="section-number">01</span>
                    <div>
                      <span className="eyebrow">OVERVIEW</span>
                      <h2>Executive summary</h2>
                    </div>
                  </div>

                  <p className="summary-text">
                    {result.analysis.summary}
                  </p>
                </section>

                <section className="result-section">
                  <div className="section-heading">
                    <span className="section-number">02</span>
                    <div>
                      <span className="eyebrow">DECISIONS</span>
                      <h2>Key decisions</h2>
                    </div>
                  </div>

                  {result.analysis.key_decisions.length > 0 ? (
                    <div className="decision-list">
                      {result.analysis.key_decisions.map(
                        (decision, index) => (
                          <div className="decision-item" key={index}>
                            <span className="check-icon">✓</span>
                            <span>{decision}</span>
                          </div>
                        )
                      )}
                    </div>
                  ) : (
                    <p className="empty-state">
                      No explicit decisions were identified.
                    </p>
                  )}
                </section>

                <section className="result-section">
                  <div className="section-heading">
                    <span className="section-number">03</span>
                    <div>
                      <span className="eyebrow">DISCUSSION</span>
                      <h2>Discussion points</h2>
                    </div>
                  </div>

                  {result.analysis.discussion_points.length > 0 ? (
                    <ul className="discussion-list">
                      {result.analysis.discussion_points.map(
                        (point, index) => (
                          <li key={index}>{point}</li>
                        )
                      )}
                    </ul>
                  ) : (
                    <p className="empty-state">
                      No discussion points were identified.
                    </p>
                  )}
                </section>

                <section className="transcript-section">
                  <details>
                    <summary>
                      <span>
                        <span className="eyebrow">SOURCE</span>
                        <strong>Full transcript</strong>
                      </span>
                      <span className="details-arrow">↓</span>
                    </summary>

                    <div className="transcript-body">
                      {result.transcript}
                    </div>
                  </details>
                </section>
              </div>

              <aside className="results-sidebar">
                <section className="action-card">
                  <div className="sidebar-heading">
                    <span className="eyebrow">NEXT STEPS</span>
                    <h2>Action items</h2>
                  </div>

                  {result.analysis.action_items.length > 0 ? (
                    <div className="action-list">
                      {result.analysis.action_items.map((item, index) => (
                        <div className="action-item" key={index}>
                          <div className="action-check"></div>

                          <div>
                            <strong>{item.task}</strong>

                            <div className="action-details">
                              <span>
                                {item.owner || "Owner not specified"}
                              </span>

                              <span>
                                {item.deadline ||
                                  "Deadline not specified"}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="empty-state">
                      No action items were identified.
                    </p>
                  )}
                </section>

                <section className="unresolved-card">
                  <div className="sidebar-heading">
                    <span className="eyebrow">FOLLOW UP</span>
                    <h2>Unresolved</h2>
                  </div>

                  {result.analysis.unresolved_issues.length > 0 ? (
                    <ul>
                      {result.analysis.unresolved_issues.map(
                        (issue, index) => (
                          <li key={index}>{issue}</li>
                        )
                      )}
                    </ul>
                  ) : (
                    <p className="empty-state">
                      No unresolved issues identified.
                    </p>
                  )}
                </section>
              </aside>
            </div>
          </section>
        )}
      </main>

      <footer className="footer">
        <span>Meeting Notes</span>
        <span>Transcript · Decisions · Action items</span>
      </footer>
    </div>
  );
}

export default App;