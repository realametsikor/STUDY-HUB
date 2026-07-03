import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Course } from "../types";
import { Search, Book, Users, Loader2 } from "lucide-react";

export default function Home() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function fetchCourses() {
      try {
        const querySnapshot = await getDocs(collection(db, "courses"));
        const courseData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        })) as Course[];
        setCourses(courseData);
      } catch (err) {
        console.error("Failed to fetch courses", err);
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
  }, []);

  const filteredCourses = courses.filter((course) =>
    course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="text-center mb-12 space-y-4">
        <h1 className="text-4xl md:text-5xl font-extrabold font-display text-slate-900 tracking-tight">
          Browse <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-500">Shared Resources</span>
        </h1>
        <p className="text-slate-500 text-lg max-w-xl mx-auto">
          Find past questions, slides, and notes uploaded by your peers at UG. 
          Tap any course to access the AI study toolkit.
        </p>
      </div>

      <div className="relative max-w-xl mx-auto mb-10">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by course code (e.g. CSCI 101)..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-2xl text-slate-700 placeholder-slate-400 shadow-sm outline-none transition-all"
        />
        <Search className="absolute left-4 top-4 w-5 h-5 text-slate-400" />
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100">
          <Book className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-700">No courses found</h3>
          <p className="text-slate-500 mt-2">Try searching for a different code or upload materials to start a new course.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <Link
              key={course.id}
              to={`/courses/${course.id}`}
              className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all group flex flex-col h-full"
            >
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <Book className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 font-display mb-1">{course.code}</h2>
              <p className="text-sm text-slate-500 flex-grow">{course.name}</p>
              <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                <Users className="w-4 h-4" />
                <span>View Resources &rarr;</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
