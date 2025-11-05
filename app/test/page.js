"use client";
import { useState } from "react";
import { Upload, Send, FileText, Bot, User } from "lucide-react";

export default function TestPage() {
    const [file, setFile] = useState(null);
    const [userId, setUserId] = useState("ewqewqeqwewq");
    const [agentId, setAgentId] = useState("agent_1");
    const [query, setQuery] = useState("Summarize the content");
    const [answer, setAnswer] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const [isAsking, setIsAsking] = useState(false);

    async function upload() {
        if (!file) return alert("Pick a file first");
        setIsUploading(true);
        const fd = new FormData();
        fd.append("file", file);
        fd.append("user_id", userId);
        fd.append("agent_id", agentId);
        const res = await fetch("/api/test", { method: "POST", body: fd });
        alert((await res.json()).uploaded || "Uploaded");
        setIsUploading(false);
    }

    async function ask() {
        setIsAsking(true);
        const res = await fetch("/api/test", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query, user_id: userId, agent_id: agentId }),
        });
        const data = await res.json();
        setAnswer(data.answer || data.error);
        setIsAsking(false);
    }

    return (
        <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="bg-linear-to-r from-blue-600 to-indigo-600 p-6 text-white">
                        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                            <FileText className="h-8 w-8" />
                            Gemini + Pinecone Test
                        </h1>
                        <p className="mt-2 text-blue-100">Upload a PDF and ask questions about its content</p>
                    </div>

                    <div className="p-6 md:p-8 space-y-6">
                        {/* Upload Section */}
                        <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                <Upload className="h-5 w-5 text-blue-600" />
                                Upload Document
                            </h2>

                            <div className="space-y-4">
                                <div className="relative">
                                    <input
                                        type="file"
                                        id="file-upload"
                                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                                        className="sr-only"
                                    />
                                    <label
                                        htmlFor="file-upload"
                                        className="flex items-center justify-center w-full h-32 px-4 transition bg-white border-2 border-gray-300 border-dashed rounded-lg appearance-none cursor-pointer hover:border-blue-400 focus:outline-none"
                                    >
                                        <div className="flex flex-col items-center space-y-2">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                            </svg>
                                            <span className="text-sm text-gray-600">
                                                {file ? file.name : "Click to upload or drag and drop"}
                                            </span>
                                            <span className="text-xs text-gray-500">PDF files only</span>
                                        </div>
                                    </label>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <User className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            value={userId}
                                            onChange={(e) => setUserId(e.target.value)}
                                            placeholder="User ID"
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Bot className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            value={agentId}
                                            onChange={(e) => setAgentId(e.target.value)}
                                            placeholder="Agent ID"
                                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <button
                                    onClick={upload}
                                    disabled={!file || isUploading}
                                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isUploading ? (
                                        <>
                                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Uploading...
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="h-5 w-5" />
                                            Upload PDF
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="flex items-center">
                            <div className="flex-1 border-t border-gray-300"></div>
                            <span className="px-4 text-sm text-gray-500">OR</span>
                            <div className="flex-1 border-t border-gray-300"></div>
                        </div>

                        {/* Query Section */}
                        <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                <Send className="h-5 w-5 text-blue-600" />
                                Ask a Question
                            </h2>

                            <div className="space-y-4">
                                <textarea
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                    rows={3}
                                    placeholder="Ask something about the uploaded document..."
                                />

                                <button
                                    onClick={ask}
                                    disabled={isAsking}
                                    className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isAsking ? (
                                        <>
                                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="h-5 w-5" />
                                            Ask
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Answer Section */}
                        {answer && (
                            <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
                                <h2 className="text-lg font-semibold text-gray-800 mb-4">Answer</h2>
                                <div className="whitespace-pre-wrap text-gray-700 bg-white p-4 rounded-lg border border-blue-100">
                                    {answer}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}