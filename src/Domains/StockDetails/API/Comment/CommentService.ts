import { useAuthenticatedRequest } from '@/composables/Auth/useAuthenticatedRequest';

interface UpdateCommentRequest {
  comment: string | null;
}

interface UpdateCommentResponse {
  success: boolean;
  comment: string | null;
  message: string | null;
}

interface SeizedPropertyResponse {
  comment: string | null;
  // other properties...
}

class CommentService {
  private getAuthenticatedRequest() {
    return useAuthenticatedRequest({
      baseURL: window.SERVICE_ENVS.API_URL,
    });
  }

  /**
   * Update comment for seized property item
   * @param uid - Seized property item UID
   * @param comment - Comment text (null to clear comment)
   * @returns Promise with update response
   */
  async updateComment(uid: string, comment: string | null): Promise<UpdateCommentResponse> {
    if (!uid) {
      throw new Error('UID is required');
    }

    // Trim and normalize comment
    const normalizedComment = comment?.trim() || null;

    const requestBody: UpdateCommentRequest = {
      comment: normalizedComment,
    };

    try {
      const authenticatedRequest = this.getAuthenticatedRequest();

      // Backend returns HTTP 200 without JSON body
      await authenticatedRequest.makeRequest(`v1/seized-property-items/${uid}/comment`, {
        method: 'PATCH',
        body: requestBody,
      });

      // If we reach here, the request was successful
      return {
        success: true,
        comment: normalizedComment,
        message: 'Комментарий успешно обновлен',
      };
    } catch (error) {
      console.error('Error updating comment:', error);

      // Return error response instead of throwing
      return {
        success: false,
        comment: null,
        message: 'Не удалось обновить комментарий. Попробуйте позже.',
      };
    }
  }
}

export default new CommentService();
