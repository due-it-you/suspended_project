# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).
#
# Example:
#
#   ["Action", "Comedy", "Drama", "Horror"].each do |genre_name|
#     MovieGenre.find_or_create_by!(name: genre_name)
#   end

# 1年分の記録（グラフで表示すると波形になる）
start = Date.new(2025, 1, 1)
days = 365
period_days = 90
user = User.find_by(line_user_id: "U84e1d1eeef1dc126554a5c29e4434c65")
(0...days).each do |i|
  date = start + i
  score = (Math.sin(2 * Math::PI * i / period_days) * 10).round
  time = date.to_time.change(hour: 12)
  user.logs.create(mood_score: score, created_at: time, updated_at: time)
end
