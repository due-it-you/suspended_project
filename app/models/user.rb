class User < ApplicationRecord
  has_many :logs, dependent: :destroy

  enum role: {
         unclear: "unclear",
         person_with_bipolar: "person_with_bipolar",
         supporter: "supporter",
       }

  validates :line_user_id, presence: true, uniqueness: true, format: { with: /\AU[0-9a-f]{32}\z/ }
  validates :role, presence: true, inclusion: { in: User.roles.keys }
end
