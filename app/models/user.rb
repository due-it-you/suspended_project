class User < ApplicationRecord
  has_many :logs, dependent: :destroy

  validates :line_user_id, presence: true, uniqueness: true, format: { with: /\AU[0-9a-f]{32}\z/ }

  enum role: {
         unclear: "unclear",
         person_with_bipolar: "person_with_bipolar",
         supporter: "supporter",
       }
end
