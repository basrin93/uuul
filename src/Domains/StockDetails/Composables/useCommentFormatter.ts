import { computed, ComputedRef } from 'vue';

export interface CommentFormatterOptions {
  maxLength?: number;
  preserveLineBreaks?: boolean;
  showEllipsis?: boolean;
  allowHtml?: boolean;
}

export function useCommentFormatter() {
  /**
   * Format comment text for display
   * @param comment - Raw comment text
   * @param options - Formatting options
   * @returns Formatted comment string
   */
  function formatComment(
    comment: string | null | undefined,
    options: CommentFormatterOptions = {}
  ): string {
    const {
      maxLength = 0,
      preserveLineBreaks = true,
      showEllipsis = true,
      allowHtml = false,
    } = options;

    if (!comment || comment.trim() === '') {
      return '';
    }

    let formatted = comment.trim();

    // Escape HTML if not allowed
    if (!allowHtml) {
      formatted = formatted
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    // Handle line breaks
    if (preserveLineBreaks) {
      formatted = formatted.replace(/\n/g, '<br>');
    }

    // Truncate if max length is specified
    if (maxLength > 0 && formatted.length > maxLength) {
      const truncated = formatted.substring(0, maxLength);
      formatted = showEllipsis ? `${truncated}...` : truncated;
    }

    return formatted;
  }

  /**
   * Create a computed property for formatted comment
   * @param commentRef - Reactive comment reference
   * @param options - Formatting options
   * @returns Computed formatted comment
   */
  function useFormattedComment(
    commentRef: ComputedRef<string | null | undefined> | (() => string | null | undefined),
    options: CommentFormatterOptions = {}
  ): ComputedRef<string> {
    return computed(() => {
      const comment = typeof commentRef === 'function' ? commentRef() : commentRef.value;
      return formatComment(comment, options);
    });
  }

  /**
   * Get comment preview (shortened version)
   * @param comment - Raw comment text
   * @param maxLength - Maximum length for preview
   * @returns Formatted preview string
   */
  function getCommentPreview(comment: string | null | undefined, maxLength: number = 100): string {
    return formatComment(comment, {
      maxLength,
      preserveLineBreaks: false,
      showEllipsis: true,
      allowHtml: false,
    });
  }

  /**
   * Check if comment is empty or only whitespace
   * @param comment - Comment to check
   * @returns True if comment is empty
   */
  function isEmptyComment(comment: string | null | undefined): boolean {
    return !comment || comment.trim() === '';
  }

  /**
   * Validate comment length
   * @param comment - Comment to validate
   * @param maxLength - Maximum allowed length
   * @returns Validation result
   */
  function validateCommentLength(
    comment: string | null | undefined,
    maxLength: number = 500
  ): { valid: boolean; message?: string } {
    if (!comment) {
      return { valid: true };
    }

    if (comment.length > maxLength) {
      return {
        valid: false,
        message: `Комментарий не должен превышать ${maxLength} символов`,
      };
    }

    return { valid: true };
  }

  return {
    formatComment,
    useFormattedComment,
    getCommentPreview,
    isEmptyComment,
    validateCommentLength,
  };
}
