import { useEffect, useRef } from 'react';
import { useSubmissionStore } from '../store/submissionStore';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';

export const useSubmissionSocket = () => {
  const { token } = useAuthStore();
  const { updateSubmission } = useSubmissionStore();
  const { addToast } = useToastStore();
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!token) {
      if (socketRef.current) {
        socketRef.current.close();
      }
      return;
    }

    // Connect to WebSocket using current window location host
    // The backend endpoint is /api/v1/submissions/ws/{token}
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    
    // In dev environment with Vite proxy, we need to connect to the actual API host
    // or proxy the WebSocket. Assuming Vite config handles WS proxying or we connect directly.
    // Standard setup: ws://localhost:8000/api/v1/submissions/ws/...
    const socketUrl = `${protocol}//${window.location.host}/api/v1/submissions/ws/${token}`;
    
    console.log(`Connecting to submission socket: ${socketUrl}`);
    const socket = new WebSocket(socketUrl);
    socketRef.current = socket;

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'submission_update') {
          updateSubmission(data.submission_id, {
            status: data.status,
            current_score: data.score
          });
          
          if (data.status === 'completed') {
              addToast(`Submission completed! Score: ${data.score}`, 'success');
          } else if (data.status === 'failed') {
              addToast('Submission failed.', 'error');
          } else if (data.status === 'running') {
              addToast('Submission is now being graded.', 'info');
          }
        }
      } catch (err) {
        console.error('Failed to parse WebSocket message', err);
      }
    };

    socket.onopen = () => {
      console.log('Submission WebSocket connected');
    };

    socket.onerror = (error) => {
      console.error('Submission WebSocket error:', error);
    };

    socket.onclose = () => {
      console.log('Submission WebSocket closed');
    };

    return () => {
      socket.close();
    };
  }, [token, updateSubmission, addToast]);

  return socketRef.current;
};
