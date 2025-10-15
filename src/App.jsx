import { useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { configureStore, createSlice, nanoid } from "@reduxjs/toolkit";

/* ─────────── Counter Slice ─────────── */
const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: {
    increment: (state) => {
      state.value += 1;
    },
    decrement: (state) => {
      if (state.value > 0) state.value -= 1;
    },
    addByAmount: (state, action) => {
      state.value += action.payload;
    },
    reset: (state) => {
      state.value = 0;
    },
  },
});
export const { increment, decrement, addByAmount, reset } = counterSlice.actions;

/* ─────────── Todos Slice ─────────── */
const todosSlice = createSlice({
  name: "todos",
  initialState: JSON.parse(localStorage.getItem("todos")) || [],
  reducers: {
    addTodo: {
      reducer(state, action) {
        state.push(action.payload);
        localStorage.setItem("todos", JSON.stringify(state));
      },
      prepare(text) {
        return { payload: { id: nanoid(), text, completed: false } };
      },
    },
    toggleTodo: (state, action) => {
      const todo = state.find((t) => t.id === action.payload);
      if (todo) todo.completed = !todo.completed;
      localStorage.setItem("todos", JSON.stringify(state));
    },
    deleteTodo: (state, action) => {
      const updated = state.filter((t) => t.id !== action.payload);
      localStorage.setItem("todos", JSON.stringify(updated));
      return updated;
    },
  },
});
export const { addTodo, toggleTodo, deleteTodo } = todosSlice.actions;

/* ─────────── Store ─────────── */
const store = configureStore({
  reducer: {
    counter: counterSlice.reducer,
    todos: todosSlice.reducer,
  },
});

/* ─────────── Counter Component ─────────── */
function Counter() {
  const count = useSelector((state) => state.counter.value);
  const dispatch = useDispatch();
  const [amount, setAmount] = useState(0);

  return (
    <div style={{ marginBottom: 30 }}>
      <h2>Счётчик (Redux Toolkit)</h2>
      <h3>{count}</h3>

      <button onClick={() => dispatch(increment())}>+1</button>
      <button onClick={() => dispatch(decrement())} disabled={count === 0}>
        -1
      </button>

      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(Number(e.target.value))}
        style={{ margin: "0 10px", width: "60px" }}
      />
      <button onClick={() => dispatch(addByAmount(amount))}>+N</button>
      <button onClick={() => dispatch(reset())}>Reset</button>
    </div>
  );
}

/* ─────────── Todos Component ─────────── */
function Todos() {
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all");
  const todos = useSelector((state) => state.todos);
  const dispatch = useDispatch();

  const filtered = todos.filter((t) =>
    filter === "active" ? !t.completed : filter === "completed" ? t.completed : true
  );

  const handleAdd = () => {
    if (text.trim()) {
      dispatch(addTodo(text));
      setText("");
    }
  };

  return (
    <div>
      <h2>Список дел (Redux Toolkit)</h2>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Новая задача..."
        style={{ padding: 5, marginRight: 10 }}
      />
      <button onClick={handleAdd}>Добавить</button>

      <div style={{ margin: "15px 0" }}>
        <button onClick={() => setFilter("all")}>All</button>
        <button onClick={() => setFilter("active")}>Active</button>
        <button onClick={() => setFilter("completed")}>Completed</button>
      </div>

      <ul>
        {filtered.map((todo) => (
          <li key={todo.id}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => dispatch(toggleTodo(todo.id))}
            />
            <span
              style={{
                textDecoration: todo.completed ? "line-through" : "none",
                marginLeft: 8,
              }}
            >
              {todo.text}
            </span>
            <button onClick={() => dispatch(deleteTodo(todo.id))}>delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ─────────── App ─────────── */
export default function App() {
  return (
    <Provider store={store}>
      <div style={{ fontFamily: "sans-serif", padding: 20 }}>
        <h1>Redux Day 1 </h1>
        <Counter />
        <hr />
        <Todos />
      </div>
    </Provider>
  );
}
