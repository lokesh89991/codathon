import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { questionSetsAPI } from '../services/api';

const ViewQuestionSet = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [questionSet, setQuestionSet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadQuestionSet();
  }, [id]);

  const loadQuestionSet = async () => {
    try {
      setLoading(true);
      const response = await questionSetsAPI.get(id);
      setQuestionSet(response.data);
    } catch (err) {
      setError('Failed to load question set');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      const response = await questionSetsAPI.exportCSV(id);
      
      // Create blob and download
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `questions_${id}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError('Failed to export CSV');
    } finally {
      setExporting(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading question set...</div>
      </div>
    );
  }

  if (error || !questionSet) {
    return (
      <div className="container">
        <div className="error">{error || 'Question set not found'}</div>
        <Link to="/question-sets" className="btn btn-secondary" style={{ marginTop: '20px' }}>
          Back to Question Sets
        </Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ maxWidth: '900px', margin: '20px auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <Link to="/question-sets" style={{ color: '#007bff', textDecoration: 'none' }}>
              ← Back to Question Sets
            </Link>
            <h1 style={{ marginTop: '10px' }}>{questionSet.role}</h1>
            <p style={{ color: '#666' }}>
              Difficulty: <strong>{questionSet.difficulty}</strong> | 
              Created: {formatDate(questionSet.created_at)}
            </p>
          </div>
          <button
            onClick={handleExport}
            className="btn btn-success"
            disabled={exporting}
          >
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>
            Questions ({questionSet.questions.length})
          </h2>

          {questionSet.questions.map((q, index) => (
            <div key={q.id} className="question-item">
              <div className="question-text">
                {index + 1}. {q.question}
              </div>
              <div className="answer-text">
                <strong>Model Answer:</strong> {q.model_answer}
              </div>
              {q.tags && q.tags.length > 0 && (
                <div className="tags-container">
                  {q.tags.map((tag, tagIndex) => (
                    <span key={tagIndex} className="tag">{tag}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ViewQuestionSet;

