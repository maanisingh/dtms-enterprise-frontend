/**
 * Research Laboratory Component
 * Monaco Editor + Jupyter Integration for data science workflows
 */

import React, { useState, useRef, useEffect } from 'react'
import Editor from '@monaco-editor/react'
import type { editor } from 'monaco-editor'

interface ResearchLabProps {
  width?: string
  height?: string
}

interface NotebookCell {
  id: string
  type: 'code' | 'markdown'
  content: string
  output?: string
  execution_count?: number
  status: 'idle' | 'running' | 'complete' | 'error'
}

export const ResearchLaboratory: React.FC<ResearchLabProps> = ({
  width = '100%',
  height = '800px'
}) => {
  const [cells, setCells] = useState<NotebookCell[]>([
    {
      id: 'cell-1',
      type: 'markdown',
      content: '# DTMS Enterprise Research Laboratory\n\nAnalyze enterprise data using Python, R, or SQL',
      status: 'idle'
    },
    {
      id: 'cell-2',
      type: 'code',
      content: `# Example: Load and analyze infrastructure data
import pandas as pd
import matplotlib.pyplot as plt

# Load infrastructure risk data
data = {
    'region': ['Scotland', 'London', 'Manchester', 'Birmingham', 'Suffolk'],
    'risk_score': [95, 98, 92, 100, 100],
    'population_at_risk': [2750000, 1500000, 2800000, 500000, 500000]
}

df = pd.DataFrame(data)
print(df)

# Visualize risk scores
df.plot(x='region', y='risk_score', kind='bar', title='Infrastructure Risk by Region')
plt.show()`,
      status: 'idle'
    }
  ])

  const [activeCell, setActiveCell] = useState<string>('cell-2')
  const [language, setLanguage] = useState<'python' | 'r' | 'sql'>('python')
  const [kernel, setKernel] = useState<'idle' | 'busy' | 'error'>('idle')
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null)

  const handleEditorDidMount = (editor: editor.IStandaloneCodeEditor) => {
    editorRef.current = editor

    // Configure editor settings
    editor.updateOptions({
      fontSize: 14,
      minimap: { enabled: true },
      lineNumbers: 'on',
      roundedSelection: true,
      scrollBeyondLastLine: false,
      automaticLayout: true,
      theme: 'vs-dark'
    })
  }

  const executeCell = async (cellId: string) => {
    const cell = cells.find(c => c.id === cellId)
    if (!cell || cell.type !== 'code') return

    // Update cell status
    setCells(prev =>
      prev.map(c =>
        c.id === cellId ? { ...c, status: 'running' as const } : c
      )
    )

    setKernel('busy')

    try {
      // Simulate execution (in production, this would connect to Jupyter kernel)
      await new Promise(resolve => setTimeout(resolve, 1500))

      // Mock output
      const output = `Execution Count: ${(cell.execution_count || 0) + 1}

Output:
           region  risk_score  population_at_risk
0       Scotland          95             2750000
1         London          98             1500000
2     Manchester          92             2800000
3     Birmingham         100              500000
4        Suffolk         100              500000

[Graph: Bar chart showing infrastructure risk by region]

✓ Cell executed successfully`

      setCells(prev =>
        prev.map(c =>
          c.id === cellId
            ? {
                ...c,
                status: 'complete' as const,
                output,
                execution_count: (c.execution_count || 0) + 1
              }
            : c
        )
      )
    } catch (error) {
      setCells(prev =>
        prev.map(c =>
          c.id === cellId
            ? {
                ...c,
                status: 'error' as const,
                output: `Error: ${error}`
              }
            : c
        )
      )
    }

    setKernel('idle')
  }

  const addCell = (type: 'code' | 'markdown', afterId?: string) => {
    const newCell: NotebookCell = {
      id: `cell-${Date.now()}`,
      type,
      content: type === 'code' ? '# New code cell' : '## New markdown cell',
      status: 'idle'
    }

    if (afterId) {
      const index = cells.findIndex(c => c.id === afterId)
      setCells(prev => [
        ...prev.slice(0, index + 1),
        newCell,
        ...prev.slice(index + 1)
      ])
    } else {
      setCells(prev => [...prev, newCell])
    }

    setActiveCell(newCell.id)
  }

  const deleteCell = (cellId: string) => {
    if (cells.length === 1) return
    setCells(prev => prev.filter(c => c.id !== cellId))
  }

  const clearOutput = (cellId: string) => {
    setCells(prev =>
      prev.map(c =>
        c.id === cellId
          ? { ...c, output: undefined, execution_count: undefined, status: 'idle' as const }
          : c
      )
    )
  }

  const runAllCells = async () => {
    for (const cell of cells) {
      if (cell.type === 'code') {
        await executeCell(cell.id)
      }
    }
  }

  const exportNotebook = () => {
    const notebook = {
      metadata: {
        kernelspec: {
          display_name: 'Python 3',
          language: 'python',
          name: 'python3'
        },
        language_info: {
          name: 'python',
          version: '3.9.0'
        }
      },
      nbformat: 4,
      nbformat_minor: 5,
      cells: cells.map(cell => ({
        cell_type: cell.type,
        execution_count: cell.execution_count || null,
        metadata: {},
        source: cell.content.split('\n'),
        outputs: cell.output ? [{ output_type: 'stream', text: cell.output }] : []
      }))
    }

    const blob = new Blob([JSON.stringify(notebook, null, 2)], {
      type: 'application/json'
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dtms-research-${Date.now()}.ipynb`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="research-laboratory" style={{ width, height }}>
      {/* Toolbar */}
      <div className="lab-toolbar">
        <div className="lab-toolbar-left">
          <button onClick={runAllCells} disabled={kernel === 'busy'}>
            ▶ Run All
          </button>
          <button onClick={() => addCell('code')} disabled={kernel === 'busy'}>
            + Code
          </button>
          <button onClick={() => addCell('markdown')} disabled={kernel === 'busy'}>
            + Markdown
          </button>
          <select
            value={language}
            onChange={e => setLanguage(e.target.value as any)}
            disabled={kernel === 'busy'}
          >
            <option value="python">Python</option>
            <option value="r">R</option>
            <option value="sql">SQL</option>
          </select>
        </div>

        <div className="lab-toolbar-right">
          <span className={`kernel-status ${kernel}`}>
            {kernel === 'idle' ? '● Kernel Idle' : kernel === 'busy' ? '⟳ Running...' : '✕ Error'}
          </span>
          <button onClick={exportNotebook}>⬇ Export .ipynb</button>
        </div>
      </div>

      {/* Cells */}
      <div className="lab-cells">
        {cells.map((cell, index) => (
          <div
            key={cell.id}
            className={`lab-cell ${cell.type} ${activeCell === cell.id ? 'active' : ''}`}
            onClick={() => setActiveCell(cell.id)}
          >
            <div className="cell-toolbar">
              <span className="cell-type">
                {cell.type === 'code' ? `[${cell.execution_count || ' '}]` : '📝'}
              </span>
              <div className="cell-actions">
                <button
                  onClick={() => executeCell(cell.id)}
                  disabled={cell.type !== 'code' || kernel === 'busy'}
                  title="Run cell"
                >
                  ▶
                </button>
                <button
                  onClick={() => clearOutput(cell.id)}
                  disabled={!cell.output}
                  title="Clear output"
                >
                  🗑
                </button>
                <button
                  onClick={() => deleteCell(cell.id)}
                  disabled={cells.length === 1}
                  title="Delete cell"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Editor */}
            {activeCell === cell.id ? (
              <div className="cell-editor">
                <Editor
                  height="200px"
                  language={cell.type === 'code' ? language : 'markdown'}
                  value={cell.content}
                  onChange={value =>
                    setCells(prev =>
                      prev.map(c =>
                        c.id === cell.id ? { ...c, content: value || '' } : c
                      )
                    )
                  }
                  onMount={handleEditorDidMount}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    lineNumbers: 'on',
                    fontSize: 13
                  }}
                />
              </div>
            ) : (
              <div className="cell-preview">
                <pre>{cell.content.slice(0, 200)}{cell.content.length > 200 ? '...' : ''}</pre>
              </div>
            )}

            {/* Output */}
            {cell.output && (
              <div className={`cell-output ${cell.status}`}>
                <pre>{cell.output}</pre>
              </div>
            )}

            {/* Status indicator */}
            {cell.status === 'running' && (
              <div className="cell-running">
                <div className="spinner"></div> Executing...
              </div>
            )}
          </div>
        ))}
      </div>

      <style jsx>{`
        .research-laboratory {
          display: flex;
          flex-direction: column;
          background: #1e1e1e;
          border-radius: 8px;
          overflow: hidden;
        }

        .lab-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          background: #2d2d2d;
          border-bottom: 1px solid #3e3e3e;
        }

        .lab-toolbar-left,
        .lab-toolbar-right {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .lab-toolbar button {
          padding: 6px 12px;
          background: #0e639c;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 13px;
        }

        .lab-toolbar button:hover:not(:disabled) {
          background: #1177bb;
        }

        .lab-toolbar button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .lab-toolbar select {
          padding: 6px 10px;
          background: #3e3e3e;
          color: white;
          border: 1px solid #5e5e5e;
          border-radius: 4px;
          font-size: 13px;
        }

        .kernel-status {
          padding: 6px 12px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
        }

        .kernel-status.idle {
          background: #106b3d;
          color: #b8f7d4;
        }

        .kernel-status.busy {
          background: #f59e0b;
          color: #fff;
        }

        .kernel-status.error {
          background: #dc2626;
          color: #fff;
        }

        .lab-cells {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
        }

        .lab-cell {
          margin-bottom: 16px;
          border: 2px solid transparent;
          border-radius: 6px;
          background: #2d2d2d;
          transition: border-color 0.2s;
        }

        .lab-cell.active {
          border-color: #0e639c;
        }

        .cell-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 12px;
          background: #3e3e3e;
          border-bottom: 1px solid #5e5e5e;
        }

        .cell-type {
          font-family: 'Courier New', monospace;
          font-size: 12px;
          color: #9cdcfe;
          min-width: 40px;
        }

        .cell-actions {
          display: flex;
          gap: 4px;
        }

        .cell-actions button {
          padding: 4px 8px;
          background: transparent;
          color: #ccc;
          border: none;
          border-radius: 3px;
          cursor: pointer;
          font-size: 12px;
        }

        .cell-actions button:hover:not(:disabled) {
          background: #505050;
          color: white;
        }

        .cell-actions button:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .cell-editor {
          padding: 8px;
        }

        .cell-preview {
          padding: 12px;
          cursor: pointer;
        }

        .cell-preview pre {
          margin: 0;
          color: #d4d4d4;
          font-size: 13px;
          font-family: 'Courier New', monospace;
          white-space: pre-wrap;
        }

        .cell-output {
          padding: 12px;
          background: #1a1a1a;
          border-top: 1px solid #3e3e3e;
        }

        .cell-output pre {
          margin: 0;
          color: #b8f7d4;
          font-size: 12px;
          font-family: 'Courier New', monospace;
          white-space: pre-wrap;
        }

        .cell-output.error pre {
          color: #f87171;
        }

        .cell-running {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          background: #2d2d2d;
          color: #f59e0b;
          font-size: 12px;
        }

        .spinner {
          width: 14px;
          height: 14px;
          border: 2px solid #3e3e3e;
          border-top: 2px solid #f59e0b;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  )
}
