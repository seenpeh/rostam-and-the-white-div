set -e
node reel.cjs
ffmpeg -loglevel error -y -framerate 30 -i reel/%d.jpg -f f32le -ar 32000 -ac 2 -i reel/sound.raw -vf 'scale=1280:720,format=yuv420p,fade=t=out:st=17.51:d=0.43' -c:v libx264 -crf 19 -preset veryfast -af 'afade=t=out:st=17.33:d=0.6' -c:a aac -b:a 160k -movflags +faststart Gameplay.mp4
