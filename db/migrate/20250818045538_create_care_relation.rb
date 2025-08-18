class CreateCareRelation < ActiveRecord::Migration[7.2]
  def change
    create_table :care_relations do |t|
      t.references :person_with_bipolar, foreign_key: { to_table: :users, on_delete: :cascade }, null: false
      t.references :supporter, foreign_key: { to_table: :users, on_delete: :cascade }, null: false

      t.timestamps

      t.index [ :person_with_bipolar_id, :supporter_id ], unique: true
    end
  end
end
