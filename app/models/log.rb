class Log < ApplicationRecord
  belongs_to :user

  validates :mood_score, presence: true, numericality: { only_integer: true, greater_than_or_equal_to: -10, less_than_or_equal_to: 10 }
end
