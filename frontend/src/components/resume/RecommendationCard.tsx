const RecommendationCard: React.FC<{ recommendation: Recommendation; index: number }> = ({
  recommendation,
  index,
}) => {
  const priorityColors = {
    high: 'bg-red-100 text-red-800 border-red-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-blue-100 text-blue-800 border-blue-200',
  };

  const categoryIcons: Record<string, string> = {
    content: '✍️',
    format: '📄',
    skills: '💡',
    experience: '💼',
    keywords: '🔑',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-gray-50 rounded-lg p-4"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">{categoryIcons[recommendation.category] || '📌'}</span>
          <span className="font-medium text-gray-900 capitalize">
            {recommendation.category}
          </span>
        </div>
        <Badge
          variant={
            recommendation.priority === 'high'
              ? 'danger'
              : recommendation.priority === 'medium'
              ? 'warning'
              : 'info'
          }
          size="sm"
        >
          {recommendation.priority} priority
        </Badge>
      </div>
      <p className="text-sm text-gray-700 font-medium">{recommendation.issue}</p>
      <p className="text-sm text-gray-600 mt-2">
        <span className="font-medium text-primary-600">Recommendation:</span>{' '}
        {recommendation.recommendation}
      </p>
      <p className="text-xs text-gray-500 mt-2">
        <span className="font-medium">Impact:</span> {recommendation.impact}
      </p>
    </motion.div>
  );
};

// Skill Gap Card Component
const SkillGapCard: React.FC<{ gap: SkillGap }> = ({ gap }) => {
  const importanceColors = {
    essential: 'bg-red-100 text-red-800',
    recommended: 'bg-yellow-100 text-yellow-800',
    'nice-to-have': 'bg-blue-100 text-blue-800',
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium text-gray-900">{gap.skill}</span>
        <Badge
          variant={
            gap.importance === 'essential'
              ? 'danger'
              : gap.importance === 'recommended'
              ? 'warning'
              : 'info'
          }
          size="sm"
        >
          {gap.importance}
        </Badge>
      </div>
      <p className="text-sm text-gray-500 capitalize">{gap.category}</p>
      {gap.learning_resource && (
        <p className="text-xs text-primary-600 mt-2 flex items-center gap-1">
          <BookOpen className="w-3 h-3" />
          {gap.learning_resource}
        </p>
      )}
    </div>
  );
};