console.log("Welcome");
function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}



let songs = [];
async function getSongs(folder) {

    currFolder = folder;
    let a = await fetch(`http://127.0.0.1:3000/songs/${folder}`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");
    // clear prev songs
    songs = []
    let lists = document.querySelector(".songLists").getElementsByTagName("ul")[0];
    lists.innerHTML = " ";
    for (const element of as) {
        if (element.href.endsWith(".mp3")) {
            let lists = document.querySelector(".songLists").getElementsByTagName("ul")[0];
            lists.innerHTML += `<li>
                        <div class="li-content">
                            <img src="img/songIcon.svg" alt="">
                            <div class="song-info">${element.href.split(`/songs/${folder}/`)[1].replaceAll("%20", " ").split("-")[0]}</div>
                            <div><img src="img/greenPlay.svg" alt=""></div>
                        </div>
                        </li>`;
            songs.push(element.href.split(`/songs/${folder}/`)[1].replaceAll("%20", " ").split("-")[0]);
        }
    }

}
let currentSong = new Audio();
let currFolder;
let playMusic = async (track, pause = true) => {
    currentSong.src = `/songs/${currFolder}/` + track;
    if (pause == true) {
        play.src = "img/pause.svg"
        currentSong.play();
    }
    document.querySelector(".songInfo").innerHTML = track;
    document.querySelector(".songDuration").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;
}
function attachSongClickHandlers() {
    const songItems = document.querySelectorAll(".songLists li");
    songItems.forEach(li => {
        li.addEventListener("click", async () => {
            const songName = li.querySelector(".song-info").innerHTML;
            await playMusic(songName);
        });
    });
}
async function dynamicAlbum() {
    let cards = document.querySelector(".cards");
    let a = await fetch(`http://127.0.0.1:3000/songs/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let anchor = div.getElementsByTagName("a");
    Array.from(anchor).forEach(async e => {
        if (e.href.includes("/songs")) {
            let folder=e.href.split("/").slice(-2)[0];
            // console.log(folder);
            let a = await fetch(`http://127.0.0.1:3000/songs/${folder}/info.json`);
            let response = await a.json();
            cards.innerHTML += `<div data-folder="${folder}" class="card">
                    <img src="http://127.0.0.1:3000/songs/${folder}/cover.jpg" alt="" srcset="">
                    <div class="playLogo">
                        <img src="img/greenPlay.svg" alt="">
                    </div>
                    <h3>${response.title}</h3>
                    <div>${response.description}</div>

                </div>`
        }
    })

}
async function main() {
    await dynamicAlbum();
    await getSongs("Haryanvi");
    playMusic(songs[0], false);
    Array.from(document.querySelector(".songLists").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", async (element) => {
            await playMusic(e.querySelector(".li-content").querySelector(".song-info").innerHTML);
        })
    })
    // Attach eventlisten to play,next and previous
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
            play.src = "img/pause.svg"
        } else {
            currentSong.pause();
            play.src = "img/playbutton.svg"

        }

    })
    currentSong.addEventListener("timeupdate", () => {

        document.querySelector(".songDuration").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
        // console.log(secondsToMinutesSeconds(currentSong.currentTime), secondsToMinutesSeconds(currentSong.duration));
    })
    // Add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100
    })

    // Add an event listener to hamburger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").classList.toggle("active");
    });

    // add next button event listener
    next.addEventListener("click", () => {

        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0].replaceAll("%20", " "));
        if (index < songs.length - 1) {
            playMusic(songs[index + 1]);
        }
    })

    // add prev button event listener
    prev.addEventListener("click", () => {

        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0].replaceAll("%20", " "));
        if (index > 0) {
            playMusic(songs[index - 1]);
        }

    })
    // volume range
    document.querySelector(".volume input").addEventListener("input", (e) => {
        currentSong.volume = parseInt(e.target.value) / 100;
        // console.log((e.target.value) / 100)
    })

    // Cards event listener
    Array.from(document.querySelectorAll(".card")).forEach(e => {
        e.addEventListener("click", async (e) => {
            const folder = e.currentTarget.dataset.folder;
            console.log("Loading folder:", folder);

            // Clear current songs and load new ones
            await getSongs(folder);

            // Reattach event listeners to new song items
            attachSongClickHandlers();
        });
    });

    // add event Listener to mute music
    document.querySelector(".volumeSvg").addEventListener("click",(e)=>{
        console.log(e.target.src);
        if(e.target.src.includes("volume.svg")){
            e.target.src="img/mute.svg";
            currentSong.volume=0;
            document.querySelector(".volume input").value=0;
            
        }else{
            e.target.src="img/volume.svg";
            currentSong.volume=.10;
            document.querySelector(".volume input").value=30;

        }
        
    })

}
main()