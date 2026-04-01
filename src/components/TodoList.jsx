import React, { useState, useRef } from 'react';
import { Plus, Trash2, Check, GripVertical, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function TodoList() {
  const { theme, todos, dispatch } = useApp();
  const [input, setInput] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);
  const inputRef = useRef(null);

  const activeTodos = todos.filter(t => !t.completed);
  const doneTodos = todos.filter(t => t.completed);

  function addTodo() {
    const text = input.trim();
    if (!text) return;
    dispatch({ type: 'ADD_TODO', payload: text });
    setInput('');
    inputRef.current?.focus();
  }

  function startEdit(todo) {
    setEditingId(todo.id);
    setEditText(todo.text);
  }

  function saveEdit(id) {
    const text = editText.trim();
    if (text) dispatch({ type: 'EDIT_TODO', payload: { id, text } });
    setEditingId(null);
  }

  // ── Drag & Drop ───────────────────────────────────────────────────────────
  function handleDragStart(e, id) {
    setDraggingId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(id));
  }

  function handleDragOver(e, id) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (id !== draggingId) setDragOverId(id);
  }

  function handleDrop(e, targetId) {
    e.preventDefault();
    if (draggingId == null || draggingId === targetId) {
      setDraggingId(null);
      setDragOverId(null);
      return;
    }
    const all = [...todos];
    const fromIdx = all.findIndex(t => t.id === draggingId);
    const toIdx = all.findIndex(t => t.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [item] = all.splice(fromIdx, 1);
    all.splice(toIdx, 0, item);
    dispatch({ type: 'REORDER_TODOS', payload: all });
    setDraggingId(null);
    setDragOverId(null);
  }

  function handleDragEnd() {
    setDraggingId(null);
    setDragOverId(null);
  }

  const glass = { background: theme.surface, border: `1px solid ${theme.border}` };

  function TaskRow({ todo }) {
    const isDragging = draggingId === todo.id;
    const isOver = dragOverId === todo.id;
    return (
      <div
        draggable
        onDragStart={e => handleDragStart(e, todo.id)}
        onDragOver={e => handleDragOver(e, todo.id)}
        onDrop={e => handleDrop(e, todo.id)}
        onDragEnd={handleDragEnd}
        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl transition-all duration-150 group ${
          isDragging ? 'opacity-40' : ''
        } ${isOver ? 'scale-[1.02]' : ''}`}
        style={{
          background: isOver ? theme.accent + '18' : theme.surface,
          border: `1px solid ${isOver ? theme.accent + '55' : theme.border}`,
          cursor: 'grab',
        }}
      >
        {/* Drag handle */}
        <GripVertical
          size={14}
          className="opacity-30 group-hover:opacity-60 shrink-0 cursor-grab"
          style={{ color: theme.text }}
        />

        {/* Checkbox */}
        <button
          onClick={() => dispatch({ type: 'TOGGLE_TODO', payload: todo.id })}
          className="shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all"
          style={{
            borderColor: todo.completed ? theme.accent : theme.border,
            background: todo.completed ? theme.accent + '33' : 'transparent',
          }}
        >
          {todo.completed && <Check size={11} style={{ color: theme.accent }} />}
        </button>

        {/* Text / Edit */}
        {editingId === todo.id ? (
          <input
            autoFocus
            value={editText}
            onChange={e => setEditText(e.target.value)}
            onBlur={() => saveEdit(todo.id)}
            onKeyDown={e => {
              if (e.key === 'Enter') saveEdit(todo.id);
              if (e.key === 'Escape') setEditingId(null);
            }}
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: theme.text }}
          />
        ) : (
          <span
            className={`flex-1 text-sm cursor-text leading-snug ${todo.completed ? 'line-through opacity-40' : ''}`}
            style={{ color: theme.text }}
            onDoubleClick={() => !todo.completed && startEdit(todo)}
          >
            {todo.text}
          </span>
        )}

        {/* Delete */}
        <button
          onClick={() => dispatch({ type: 'DELETE_TODO', payload: todo.id })}
          className="opacity-0 group-hover:opacity-60 hover:!opacity-100 shrink-0 transition-opacity"
          style={{ color: theme.text }}
        >
          <Trash2 size={13} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 h-full overflow-hidden">
      {/* Input */}
      <div
        className="flex items-center gap-2 px-3 py-2 rounded-xl"
        style={glass}
      >
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTodo()}
          placeholder="Add a task…"
          className="flex-1 bg-transparent outline-none text-sm placeholder:opacity-40"
          style={{ color: theme.text }}
        />
        <button
          onClick={addTodo}
          className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95"
          style={{ background: theme.accent + '33', color: theme.accent }}
        >
          <Plus size={15} />
        </button>
      </div>

      {/* Active todos */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 min-h-0">
        {activeTodos.length === 0 && (
          <p className="text-center text-sm py-6 opacity-40" style={{ color: theme.text }}>
            No tasks yet. Add one above!
          </p>
        )}
        {activeTodos.map(t => (
          <TaskRow key={t.id} todo={t} />
        ))}

        {/* Completed section */}
        {doneTodos.length > 0 && (
          <>
            <p className="text-xs font-semibold uppercase tracking-widest mt-3 mb-1 px-1 opacity-40" style={{ color: theme.text }}>
              Completed ({doneTodos.length})
            </p>
            {doneTodos.map(t => (
              <TaskRow key={t.id} todo={t} />
            ))}
          </>
        )}
      </div>

      {/* Stats bar */}
      {todos.length > 0 && (
        <div
          className="text-xs px-3 py-2 rounded-lg flex justify-between items-center"
          style={{ background: theme.surface, border: `1px solid ${theme.border}`, color: theme.subtext }}
        >
          <span>{activeTodos.length} remaining</span>
          <span>{doneTodos.length} done</span>
        </div>
      )}
    </div>
  );
}
