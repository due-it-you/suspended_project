require "net/http"
require "uri"

class LogsController < ApplicationController
  def index
  end

  def new
  end

  def create
    # IDトークンの検証 / UIDの取得
    id_token = log_params[:id_token]
    mood_score = log_params[:mood_score]
    channel_id = ENV["LINE_LIFF_CHANNEL_ID"]
    res = Net::HTTP.post_form(URI.parse("https://api.line.me/oauth2/v2.1/verify"), { "id_token" => id_token, "client_id" => channel_id })
    result = JSON.parse(res.body)
    uid = result["sub"]

    current_user = User.find_by(line_user_id: uid)

    if current_user.logs.exists?(created_at: Date.today.all_day)
      return render json: { status: "error", message: "既に本日の記録は済んでいます。" }
    end

    log = current_user.logs.new(mood_score: mood_score)
    if log.save
      render json: { status: "success", message: "記録の保存に成功しました！" }
    else
      render json: { status: "error", message: "記録の保存に失敗しました。" }
    end
  end

  def chart_data
    # IDトークンの検証 / UIDの取得
    id_token = log_params[:id_token]
    channel_id = ENV["LINE_LIFF_CHANNEL_ID"]
    res = Net::HTTP.post_form(URI.parse("https://api.line.me/oauth2/v2.1/verify"), { "id_token" => id_token, "client_id" => channel_id })
    result = JSON.parse(res.body)
    uid = result["sub"]

    if current_user = User.find_by(line_user_id: uid)
      mood_series = current_user.logs.order(:created_at).pluck(:mood_score)
      date_series = current_user.logs.order(:created_at).pluck(:created_at).map { |time| time.strftime("%m/%d") }
      render json: { moodSeries: mood_series, dateSeries: date_series, status: "ok" }
    else
      render json: { status: "error" }
    end
  end

  private

  def log_params
    params.require(:log).permit(:id_token, :mood_score)
  end
end
