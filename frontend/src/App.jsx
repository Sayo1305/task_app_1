/** @format */

import { useState, useEffect } from "react";
import axios from "axios";
import { PencilIcon } from "@heroicons/react/24/outline"; // optional, can use any icon

export default function App() {
   const [todos, setTodos] = useState([]);
   const [deletedTodos, setDeletedTodos] = useState([]);
   const [showModal, setShowModal] = useState(false);
   const [task, setTask] = useState("");
   const [currentEdit, setCurrentEdit] = useState(null); // new

   const API_URL = "http://localhost:8000/tasks";

   // Load tasks
   useEffect(() => {
      const localTodos = localStorage.getItem("todos");
      const localDeleted = localStorage.getItem("deletedTodos");

      if (localTodos) {
         setTodos(JSON.parse(localTodos));
      } else {
         axios.get(API_URL).then((res) => {
            // Set initial todos from API response
            // there deleted and todos are separated based on is_done status
            const activeTodos = res.data.filter((todo) => !todo.is_done);
            const completedTodos = res.data.filter((todo) => todo.is_done);
            setTodos(activeTodos);
            setDeletedTodos(completedTodos);
            // Save to localStorage
            localStorage.setItem("todos", JSON.stringify(activeTodos));
            localStorage.setItem("deletedTodos", JSON.stringify(completedTodos));
         });
      }

      if (localDeleted) setDeletedTodos(JSON.parse(localDeleted));
   }, []);

   // Add or update task
   const addTask = async () => {
      if (!task.trim()) return;

      if (currentEdit) {
         // Update existing task
         try {
            const res = await axios.put(`${API_URL}/${currentEdit.id}`, { task });
            const updatedTodos = todos.map((t) => (t.id === currentEdit.id ? res.data : t));
            setTodos(updatedTodos);
            localStorage.setItem("todos", JSON.stringify(updatedTodos));
            setCurrentEdit(null);
            setTask("");
            setShowModal(false);
         } catch (err) {
            console.error(err);
         }
      } else {
         // Create new task
         try {
            const res = await axios.post(API_URL + "/", { task });
            const newTodos = [...todos, res.data];
            setTodos(newTodos);
            localStorage.setItem("todos", JSON.stringify(newTodos));
            setTask("");
            setShowModal(false);
         } catch (err) {
            console.error(err);
         }
      }
   };

   const toggleDone = async (id) => {
      const todo = todos.find((t) => t.id === id);
      if (!todo) return;

      try {
         const res = await axios.put(`${API_URL}/${id}`, {
            is_done: !todo.is_done,
         });
         const updatedTodos = todos.map((t) => (t.id === id ? res.data : t));
         setTodos(updatedTodos);
         localStorage.setItem("todos", JSON.stringify(updatedTodos));
      } catch (err) {
         console.error(err);
      }
   };

   const deleteTask = async (id) => {
      const todoToDelete = todos.find((t) => t.id === id);
      if (!todoToDelete) return;

      try {
         await axios.put(`${API_URL}/${id}`, { is_done: true });
         const newTodos = todos.filter((t) => t.id !== id);
         const newDeleted = [...deletedTodos, { ...todoToDelete, is_done: true }];
         setTodos(newTodos);
         setDeletedTodos(newDeleted);
         localStorage.setItem("todos", JSON.stringify(newTodos));
         localStorage.setItem("deletedTodos", JSON.stringify(newDeleted));
      } catch (err) {
         console.error(err);
      }
   };

   const addToTodos = async (id) => {
      const todo = deletedTodos.find((t) => t.id === id);
      if (!todo) return;

      try {
         const res = await axios.put(`${API_URL}/${id}`, { is_done: false });
         const newTodos = [...todos, res.data];
         const newDeleted = deletedTodos.filter((t) => t.id !== id);
         setTodos(newTodos);
         setDeletedTodos(newDeleted);
         localStorage.setItem("todos", JSON.stringify(newTodos));
         localStorage.setItem("deletedTodos", JSON.stringify(newDeleted));
      } catch (err) {
         console.error(err);
      }
   };


   const startEdit = (todo) => {
      setCurrentEdit(todo);
      setTask(todo.task);
      setShowModal(true);
   };

   return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center p-4">
         <h1 className="text-3xl font-bold mb-6">Todo List</h1>

         {/* Active Todos */}
         <ul className="w-full max-w-md">
            {todos.map((todo) => (
               <li
                  key={todo.id}
                  className="flex items-center justify-between mb-2 bg-white p-3 rounded shadow"
               >
                  <span
                     className={`${
                        todo.is_done ? "line-through text-gray-400" : ""
                     } cursor-pointer`}
                     onClick={() => toggleDone(todo.id)}
                  >
                     {todo.task}
                  </span>
                  <div className="flex items-center gap-2">
                     <button
                        onClick={() => deleteTask(todo.id)}
                        className="text-red-500"
                     >
                        <input
                           type="checkbox"
                           checked={todo.is_done}
                           readOnly
                        />
                     </button>
                     <div className="h-6 w-0.5 bg-black"></div>
                     <button
                        onClick={() => startEdit(todo)}
                        className="text-blue-500"
                     >
                        <PencilIcon className="h-5 w-5" />
                     </button>
                  </div>
               </li>
            ))}
         </ul>

         <div className="w-full h-0.5 bg-black my-8"></div>

         {/* Deleted Todos */}
         <ul className="w-full max-w-md">
            {deletedTodos.map((todo) => (
               <li
                  key={todo.id}
                  className="flex items-center justify-between mb-2 bg-white p-3 rounded shadow"
               >
                  <span className="line-through text-gray-400 cursor-pointer">{todo.task}</span>
                  <button
                     onClick={() => addToTodos(todo.id)}
                     className="text-green-500"
                  >
                     <input
                        type="checkbox"
                        checked={true}
                        readOnly
                     />
                  </button>
               </li>
            ))}
         </ul>

         {/* Floating + Button */}
         <button
            className="fixed bottom-8 right-8 bg-green-500 text-white w-16 h-16 rounded-full text-3xl flex items-center justify-center shadow-lg"
            onClick={() => {
               setCurrentEdit(null);
               setTask("");
               setShowModal(true);
            }}
         >
            +
         </button>

         {/* Modal */}
         {showModal && (
            <div className="fixed inset-0 bg-black/40 bg-opacity-40 flex items-center justify-center">
               <div className="bg-white p-6 rounded shadow w-full max-w-sm">
                  <h2 className="text-xl font-bold mb-4">
                     {currentEdit ? "Edit Task" : "Add Task"}
                  </h2>
                  <input
                     type="text"
                     className="border p-2 w-full rounded mb-4"
                     placeholder="Enter your task"
                     value={task}
                     onChange={(e) => setTask(e.target.value)}
                  />
                  <div className="flex justify-end">
                     <button
                        className="bg-gray-300 px-4 py-2 rounded mr-2"
                        onClick={() => setShowModal(false)}
                     >
                        Cancel
                     </button>
                     <button
                        className="bg-green-500 text-white px-4 py-2 rounded"
                        onClick={addTask}
                     >
                        {currentEdit ? "Update" : "Add"}
                     </button>
                  </div>
               </div>
            </div>
         )}
      </div>
   );
}
