class User < ApplicationRecord
  has_many :logs, dependent: :destroy
  has_many :supported_user_relationships, class_name: "CareRelation", foreign_key: :person_with_bipolar_id, dependent: :destroy
  has_many :supporter_relationships, class_name: "CareRelation", foreign_key: :supporter_id, dependent: :destroy
  has_many :supporters, through: :supported_user_relationships, source: :supporter
  has_many :supported_users, through: :supporter_relationships, source: :person_with_bipolar

  enum role: {
         unclear: "unclear",
         person_with_bipolar: "person_with_bipolar",
         supporter: "supporter",
       }

  validates :line_user_id, presence: true, uniqueness: true, format: { with: /\AU[0-9a-f]{32}\z/ }
  validates :role, presence: true, inclusion: { in: User.roles.keys }
end
