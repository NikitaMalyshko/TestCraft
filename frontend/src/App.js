// src/App.js
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { initDemoData } from './utils/storage';
import Layout from './components/Layout';
import TestList from './components/TestList';
import TestPassing from './components/TestPassing';
import TestResult from './components/TestResult';
import TestEditor from './components/Admin/TestEditor';
import QuestionEditor from './components/Admin/QuestionEditor';
import PositionEditor from './components/Admin/PositionEditor';
import ResultsList from './components/Admin/ResultsList';
import NotFound from './components/NotFound';
import './App.css';

function App() {
  useEffect(() => {
    initDemoData();
  }, []);

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<TestList />} />
          <Route path="/test/:id" element={<TestPassing />} />
          <Route path="/result/:resultId" element={<TestResult />} />
          <Route path="/admin" element={<TestEditor />} />
          <Route path="/admin/positions" element={<PositionEditor />} />
          <Route path="/admin/results" element={<ResultsList />} />
          <Route path="/admin/questions/:testId" element={<QuestionEditor />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
