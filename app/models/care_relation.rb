class CareRelation < ApplicationRecord
  belongs_to :person_with_bipolar, class_name: "User"
  belongs_to :supporter, class_name: "User"
end
