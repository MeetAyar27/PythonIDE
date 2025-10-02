// renderer.js
require.config({ paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.41.0/min/vs' } });

require(['vs/editor/editor.main'], function () {
  // DOM Elements
  const editorContainer = document.getElementById('editor-container');
  const runBtn = document.getElementById('runBtn');
  const output = document.getElementById('output');
  const splitter = document.getElementById('splitter');
  const outputPanel = document.getElementById('output-panel');
  const ideContainer = document.getElementById('ide-container');

  // ===== Initialize Monaco Editor =====
  const editor = monaco.editor.create(editorContainer, {
    value: '# Write Python code here\nprint("Hello, IDE!")',
    language: 'python',
    theme: 'vs-dark',
    automaticLayout: true,
    fontSize: 15,
    fontFamily: 'Fira Code, Consolas, monospace'
  });

  // ===== Run Python Code =====
  runBtn.addEventListener('click', () => {
    output.textContent = 'Running...';
    window.electronAPI.runPython(editor.getValue());
  });

  window.electronAPI.onPythonOutput((data) => {
    if (data.error) output.textContent = data.error.message;
    else if (data.stderr) output.textContent = data.stderr;
    else output.textContent = data.stdout;
  });

  // ===== Autocomplete =====
  let debounceTimer;
  editor.onDidChangeModelContent(() => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => window.electronAPI.getAutocomplete(editor.getValue()), 300);
  });

  window.electronAPI.onAutocompleteResult((suggestions) => {
    monaco.languages.registerCompletionItemProvider('python', {
      provideCompletionItems: () => ({
        suggestions: suggestions.map(s => ({
          label: s,
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: s
        }))
      })
    });
  });

  // ===== Splitter Drag (Resize Output Panel) =====
  let isDragging = false;

  splitter.addEventListener('mousedown', () => {
    isDragging = true;
    document.body.style.cursor = 'row-resize';
  });

  document.addEventListener('mousemove', e => {
    if (!isDragging) return;
    const rect = ideContainer.getBoundingClientRect();
    let newOutputHeight = rect.bottom - e.clientY;
    const minHeight = 100, maxHeight = rect.height - 100;
    if (newOutputHeight < minHeight) newOutputHeight = minHeight;
    if (newOutputHeight > maxHeight) newOutputHeight = maxHeight;
    outputPanel.style.height = `${newOutputHeight}px`;
  });

  document.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      document.body.style.cursor = 'default';
    }
  });
});
