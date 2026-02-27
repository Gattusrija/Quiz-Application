from django.urls import path
from . import views

urlpatterns = [
    path('start/', views.quiz_start, name='quiz_start'),
    path('fetch-questions/', views.fetch_questions, name='fetch_questions'),
    path('save-score/', views.save_score, name='save_score'),
    path('history/', views.quiz_history, name='quiz_history'),
]
