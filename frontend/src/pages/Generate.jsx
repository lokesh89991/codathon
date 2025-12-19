import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateAPI, questionSetsAPI } from '../services/api';

const Generate = () => {
  const [role, setRole] = useState('');
  const [difficulty, setDifficulty] = useState('Mid');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState(null);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!role.trim()) {
      setError('Please enter a role');
      return;
    }

    setError('');
    setLoading(true);
    setQuestions(null);

    try {
      const response = await generateAPI.generate(role, difficulty);
      setQuestions(response.data.questions);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!questions) return;

    setSaving(true);
    setError('');

    try {
      const questionSetData = {
        role,
        difficulty,
        questions: questions.map(q => ({
          question: q.question,
          model_answer: q.model_answer,
          tags: q.tags || []
        }))
      };

      await questionSetsAPI.create(questionSetData);
      navigate('/question-sets');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save question set. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container">
      <div style={{ maxWidth: '800px', margin: '20px auto' }}>
        <h1 style={{ marginBottom: '20px' }}>Generate Interview Questions</h1>

        <div className="card">
          <form onSubmit={handleGenerate}>
            <div className="form-group">
              <label>Role</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., Software Developer, Mobile App Developer, QA Engineer"
                required
              />
            </div>

            <div className="form-group">
              <label>Difficulty Level</label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="Junior">Junior</option>
                <option value="Mid">Mid</option>
                <option value="Senior">Senior</option>
              </select>
            </div>

            {error && <div className="error">{error}</div>}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Generating Questions...' : 'Generate Questions'}
            </button>
          </form>
        </div>

        {questions && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2>Generated Questions ({questions.length})</h2>
              <button
                onClick={handleSave}
                className="btn btn-success"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Question Set'}
              </button>
            </div>

            {questions.map((q, index) => (
              <div key={index} className="question-item">
                <div className="question-text">
                  {index + 1}. {q.question}
                </div>
                <div className="answer-text">
                  <strong>Answer:</strong> {q.model_answer}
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
        )}
      </div>
    </div>
  );
};

export default Generate;

