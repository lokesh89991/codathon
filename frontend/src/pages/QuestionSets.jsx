import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { questionSetsAPI } from '../services/api';

const QuestionSets = () => {
  const [questionSets, setQuestionSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadQuestionSets();
  }, []);

  const loadQuestionSets = async () => {
    try {
      setLoading(true);
      const response = await questionSetsAPI.list();
      setQuestionSets(response.data);
    } catch (err) {
      setError('Failed to load question sets');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadQuestionSets();
      return;
    }

    try {
      setLoading(true);
      const response = await questionSetsAPI.search(searchQuery);
      setQuestionSets(response.data);
    } catch (err) {
      setError('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading question sets...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ maxWidth: '1000px', margin: '20px auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h1>My Question Sets</h1>
          <Link to="/generate" className="btn btn-primary">Generate New</Link>
        </div>

        <div className="card">
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search by role, difficulty, question text, or tags..."
              style={{ flex: 1 }}
            />
            <button onClick={handleSearch} className="btn btn-secondary">Search</button>
            {searchQuery && (
              <button onClick={() => { setSearchQuery(''); loadQuestionSets(); }} className="btn btn-secondary">
                Clear
              </button>
            )}
          </div>

          {error && <div className="error">{error}</div>}

          {questionSets.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
              {searchQuery ? 'No question sets found matching your search.' : 'No question sets yet. Generate your first set!'}
            </div>
          ) : (
            <div>
              {questionSets.map((qs) => (
                <div key={qs.id} style={{ borderBottom: '1px solid #eee', padding: '15px 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h3 style={{ marginBottom: '5px' }}>{qs.role}</h3>
                      <p style={{ color: '#666', marginBottom: '5px' }}>
                        Difficulty: <strong>{qs.difficulty}</strong> | 
                        Questions: <strong>{qs.question_count}</strong> | 
                        Created: {formatDate(qs.created_at)}
                      </p>
                    </div>
                    <Link to={`/question-sets/${qs.id}`} className="btn btn-primary">
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuestionSets;

