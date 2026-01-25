'use client';

import Button from '@/components/common/Button';
import Input from '@/components/common/Input';

/**
 * GradingSection (Dumb Component)
 * Displays grading status and provides form for teachers to grade submissions.
 */
export default function GradingSection({ 
    grade,
    loading,
    saving,
    isEditing,
    formData,
    handlers,
    isTeacher,
    maxScore
}) {
    const { onChange, onSave, setEditing } = handlers;

    if (loading) return <div className="text-gray-500 text-sm">Loading grade info...</div>;

    // View Mode
    if (!isEditing) {
        if (!grade) {
            return (
                <div className="mt-8 border-t pt-6">
                    <h2 className="text-lg font-semibold mb-3 text-gray-800">Grade & Feedback</h2>
                    {isTeacher ? (
                        <div className="bg-gray-50 p-6 rounded-md text-center">
                            <p className="text-gray-500 mb-4">This submission has not been graded yet.</p>
                            <Button onClick={() => setEditing(true)}>
                                Grade Submission
                            </Button>
                        </div>
                    ) : (
                        <div className="bg-gray-50 p-4 rounded-md text-gray-500 italic">
                            Not yet graded.
                        </div>
                    )}
                </div>
            );
        }

        return (
            <div className="mt-8 border-t pt-6">
                 <div className="flex justify-between items-center mb-3">
                    <h2 className="text-lg font-semibold text-gray-800">Grade & Feedback</h2>
                    {isTeacher && (
                        <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                            Edit Grade
                        </Button>
                    )}
                </div>
                
                <div className="bg-white border rounded-md p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-3xl font-bold text-blue-600">{grade.score}</span>
                        <span className="text-gray-400 text-xl font-light">/ {maxScore}</span>
                    </div>
                    
                    {grade.feedback && (
                        <div>
                            <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">Teacher Feedback</h4>
                            <div className="bg-gray-50 p-4 rounded text-gray-700 whitespace-pre-wrap">
                                {grade.feedback}
                            </div>
                        </div>
                    )}
                    
                    <div className="mt-4 text-xs text-gray-400 text-right">
                        Graded by {grade.grader_name || 'Teacher'} on {new Date(grade.graded_at).toLocaleString()}
                    </div>
                </div>
            </div>
        );
    }

    // Edit Mode (Only for teachers)
    if (!isTeacher) return null;

    return (
        <div className="mt-8 border-t pt-6">
            <h2 className="text-lg font-semibold mb-3 text-gray-800">
                {grade ? 'Edit Grade' : 'Grade Submission'}
            </h2>
            
            <form onSubmit={onSave} className="bg-white border rounded-lg p-6 shadow-sm">
                <div className="mb-4">
                    <Input
                        label={`Score (Max: ${maxScore})`}
                        type="number"
                        name="score"
                        value={formData.score}
                        onChange={onChange}
                        required
                        min="0"
                        max={maxScore}
                        className="w-32"
                    />
                </div>
                
                <div className="mb-6">
                    <label className="block text-gray-900 text-sm font-bold mb-2">Feedback</label>
                    <textarea
                        name="feedback"
                        value={formData.feedback}
                        onChange={onChange}
                        rows="4"
                        className="w-full px-3 py-2 border border-gray-400 text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Provide constructive feedback..."
                    />
                </div>
                
                <div className="flex justify-end gap-3">
                    <Button 
                        type="button" 
                        variant="ghost" 
                        onClick={() => setEditing(false)}
                        disabled={saving}
                    >
                        Cancel
                    </Button>
                    <Button 
                        type="submit" 
                        isLoading={saving}
                    >
                        Save Grade
                    </Button>
                </div>
            </form>
        </div>
    );
}
