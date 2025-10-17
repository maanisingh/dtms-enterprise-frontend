import { useState } from 'react'
import { format } from 'date-fns'
import { ChevronDown, ChevronUp, Heart, Repeat2, MessageSquare, Eye, TrendingUp, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { ImageAnalysisBadge, ImageAnalysisSection } from './image-analysis-badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface TweetAnalysisCardProps {
  tweet: {
    tweet_id?: string
    text: string
    created_at: string
    has_media?: boolean
    media_count?: number
    media?: any[]
    is_deleted_on_twitter?: boolean
    deleted_at?: string | null
    image_analysis?: {
      analyses?: Array<{
        scene_description: string
        ocr_text: string | null
        sentiment: 'positive' | 'neutral' | 'negative'
        inappropriate_content: {
          detected: boolean
          categories: string[]
          severity: 'low' | 'medium' | 'high' | 'critical'
        }
        confidence_score: number
      }>
      summary?: {
        total_images: number
        has_inappropriate_content: boolean
        max_severity: string
        combined_description: string
        all_ocr_text: string[]
        overall_sentiment: string
      }
    } | null
    has_image_analysis?: boolean
    public_metrics?: {
      like_count?: number
      retweet_count?: number
      reply_count?: number
      quote_count?: number
      impression_count?: number
    }
    risk_score?: number
    risk_level?: string
    risk_factors?: string[]
    sentiment_score?: number
    sentiment_label?: string
    topics?: string[]
    recommendations?: string[]
  }
  index?: number
  className?: string
  user_id?: string
  onDelete?: (tweet_id: string) => void
}

export function TweetAnalysisCard({ tweet, index, className, user_id, onDelete }: TweetAnalysisCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const hasImageAnalysis = tweet.has_image_analysis && tweet.image_analysis?.summary
  const hasTweetAnalysis = !!(tweet.risk_score || tweet.sentiment_score || tweet.risk_factors || tweet.recommendations)

  const handleDelete = async () => {
    if (!tweet.tweet_id || !user_id || !onDelete) return

    setIsDeleting(true)
    try {
      await onDelete(tweet.tweet_id)
      setShowDeleteDialog(false)
    } catch (error) {
      console.error('Failed to delete tweet:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  // Determine border color based on inappropriate content
  const getBorderColor = () => {
    if (tweet.image_analysis?.summary?.has_inappropriate_content) {
      const severity = tweet.image_analysis.summary.max_severity
      switch (severity) {
        case 'critical':
          return 'border-red-500/50'
        case 'high':
          return 'border-orange-500/50'
        case 'medium':
          return 'border-yellow-500/50'
        default:
          return 'border-border'
      }
    }

    return 'border-border'
  }

  return (
    <div
      className={cn(
        'border rounded-lg transition-all duration-200',
        getBorderColor(),
        isExpanded ? 'bg-muted/20' : 'hover:bg-muted/50',
        className
      )}
    >
      {/* Main Tweet Content (Always Visible) */}
      <div className='p-4 space-y-3'>
        {/* Header with Index and Status */}
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            {index !== undefined && (
              <div className='text-xs text-muted-foreground font-mono'>Tweet #{index + 1}</div>
            )}
            {tweet.is_deleted_on_twitter && (
              <Badge variant='destructive' className='text-xs'>
                Deleted from Twitter
              </Badge>
            )}
          </div>
        </div>

        {/* Tweet Text */}
        <div className='space-y-2'>
          <p className='text-sm leading-relaxed'>{tweet.text}</p>
        </div>

        {/* Analysis Badges Row */}
        {(tweet.has_media || tweet.has_image_analysis) && (
          <div className='flex items-center gap-2 flex-wrap'>
            <ImageAnalysisBadge
              hasImages={tweet.has_media}
              hasAnalysis={tweet.has_image_analysis}
              inappropriateContent={tweet.image_analysis?.summary?.has_inappropriate_content}
              severity={tweet.image_analysis?.summary?.max_severity as any}
            />
          </div>
        )}

        {/* Metrics & Expand Button Row */}
        <div className='flex items-center justify-between pt-2 border-t'>
          {/* Engagement Metrics */}
          <div className='flex items-center gap-4 text-xs text-muted-foreground'>
            <span>{format(new Date(tweet.created_at), 'MMM d, yyyy')}</span>
            {tweet.public_metrics && (
              <>
                <div className='flex items-center gap-1'>
                  <Heart className='h-3 w-3' />
                  <span>{tweet.public_metrics.like_count || 0}</span>
                </div>
                <div className='flex items-center gap-1'>
                  <Repeat2 className='h-3 w-3' />
                  <span>{tweet.public_metrics.retweet_count || 0}</span>
                </div>
                <div className='flex items-center gap-1'>
                  <MessageSquare className='h-3 w-3' />
                  <span>{tweet.public_metrics.reply_count || 0}</span>
                </div>
                {tweet.public_metrics.impression_count !== undefined && (
                  <div className='flex items-center gap-1'>
                    <Eye className='h-3 w-3' />
                    <span>{tweet.public_metrics.impression_count || 0}</span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Action Buttons */}
          <div className='flex items-center gap-2'>
            {/* Delete Button (only if tweet_id, user_id, and onDelete are provided) */}
            {tweet.tweet_id && user_id && onDelete && !tweet.is_deleted_on_twitter && (
              <Button
                variant='ghost'
                size='sm'
                onClick={() => setShowDeleteDialog(true)}
                className='h-7 text-xs text-destructive hover:text-destructive'
              >
                <Trash2 className='h-3 w-3' />
              </Button>
            )}

            {/* Expand/Collapse Button (always show) */}
            <Button
              variant='ghost'
              size='sm'
              onClick={() => setIsExpanded(!isExpanded)}
              className='h-7 text-xs'
            >
              {isExpanded ? (
                <>
                  Collapse
                  <ChevronUp className='ml-1 h-3 w-3' />
                </>
              ) : (
                <>
                  View Details
                  <ChevronDown className='ml-1 h-3 w-3' />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className='px-4 pb-4 border-t bg-muted/30'>
          <div className='pt-4 space-y-4'>
            {/* Tweet Analysis Section */}
            {hasTweetAnalysis && (
              <div>
                <div className='flex items-center gap-2 text-sm font-medium mb-3'>
                  <TrendingUp className='h-4 w-4' />
                  Tweet Analysis
                </div>
                <div className='space-y-3 text-sm'>
                  {/* Risk Assessment */}
                  {(tweet.risk_score !== undefined || tweet.risk_level) && (
                    <div className='space-y-1'>
                      <div className='flex items-center justify-between'>
                        <span className='font-medium'>Risk Assessment:</span>
                        <div className='flex items-center gap-2'>
                          {tweet.risk_level && (
                            <span className={cn(
                              'text-xs px-2 py-0.5 rounded-full',
                              tweet.risk_level === 'low' && 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
                              tweet.risk_level === 'medium' && 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
                              tweet.risk_level === 'high' && 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            )}>
                              {tweet.risk_level?.toUpperCase() || 'UNKNOWN'}
                            </span>
                          )}
                          {tweet.risk_score !== undefined && (
                            <span className='font-mono'>{tweet.risk_score}/100</span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Sentiment */}
                  {(tweet.sentiment_score !== undefined || tweet.sentiment_label) && (
                    <div className='flex items-center justify-between'>
                      <span className='font-medium'>Sentiment:</span>
                      <div className='flex items-center gap-2'>
                        {tweet.sentiment_label && (
                          <span className={cn(
                            'text-xs px-2 py-0.5 rounded-full',
                            tweet.sentiment_label === 'positive' && 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
                            tweet.sentiment_label === 'neutral' && 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
                            tweet.sentiment_label === 'negative' && 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          )}>
                            {tweet.sentiment_label}
                          </span>
                        )}
                        {tweet.sentiment_score !== undefined && (
                          <span className='font-mono'>{tweet.sentiment_score}/100</span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Topics */}
                  {tweet.topics && tweet.topics.length > 0 && (
                    <div className='space-y-1'>
                      <span className='font-medium'>Topics:</span>
                      <div className='flex flex-wrap gap-1 mt-1'>
                        {tweet.topics.map((topic, i) => (
                          <span key={i} className='text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'>
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Risk Factors */}
                  {tweet.risk_factors && tweet.risk_factors.length > 0 && (
                    <div className='space-y-1'>
                      <span className='font-medium text-red-600 dark:text-red-400'>Risk Factors:</span>
                      <ul className='list-disc list-inside space-y-1 text-muted-foreground'>
                        {tweet.risk_factors.map((factor, i) => (
                          <li key={i}>{factor}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Recommendations */}
                  {tweet.recommendations && tweet.recommendations.length > 0 && (
                    <div className='space-y-1'>
                      <span className='font-medium text-blue-600 dark:text-blue-400'>Recommendations:</span>
                      <ul className='list-disc list-inside space-y-1 text-muted-foreground'>
                        {tweet.recommendations.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Image Analysis Section */}
            {hasImageAnalysis && (
              <div>
                <div className='flex items-center gap-2 text-sm font-medium mb-3'>
                  <TrendingUp className='h-4 w-4' />
                  Image Analysis
                </div>
                <ImageAnalysisSection imageAnalysis={tweet.image_analysis!} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Tweet from Twitter</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this tweet from Twitter? This action cannot be undone.
              The tweet will be removed from your Twitter profile.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
            >
              {isDeleting ? 'Deleting...' : 'Delete Tweet'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
