import {
  Aperture,
  ArrowRight,
  Cake,
  CircleHelp,
  Keyboard,
  Search,
  X,
} from "lucide-react";
import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import ConfigureSvg from "../../assets/images/svg/configure.svg";
import SlackStatusImg from "../../assets/images/svg/slack-status.svg";
import SlackRemainderSvg from "../../assets/images/svg/set-remainder.svg";
import SlackEmojiSvg from "../../assets/images/svg/slack-emoji.svg";
import SlackVideoSvg from "../../assets/images/svg/slack-video.svg";
import { QuestionIcon } from "./Icons";
import { BiQuestionMark } from "react-icons/bi";
import { Link } from "react-router-dom";
import { MdEditSquare } from "react-icons/md";

const Help = ({ helpDesk, setHelpDesk }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const slides = [
    {
      title: "New layout for channels and DMs",
      subtitle: "Add files, workflows, and more to tabs",
      image: "/src/assets/images/png/help-card-one.png", // Replace with your image
      isNew: true,
    },
    {
      title: "Create workflows fast",
      subtitle: "Organize your automation quickly",
      image: "/src/assets/images/png/help-card-one.png",
      isNew: true,
    },
    {
      title: "Stay in the loop",
      subtitle: "Easily send updates and files",
      image: "/src/assets/images/png/help-card-one.png",
      isNew: false,
    },
  ];

  const helpItems = [
    {
      title: "Configure your Slack notifications",
      icon: ConfigureSvg,
      bgColor: "#EDE7ED",
    },
    {
      title: "Set up channel workflows",
      icon: SlackStatusImg,
      bgColor: "#E0F7FA",
    },
    {
      title: "Set a remainder",
      icon: SlackRemainderSvg,
      bgColor: "#EDE7ED",
    },
    {
      title: "Use emoji and reactions",
      icon: SlackEmojiSvg,
      bgColor: "#EDE7ED",
    },
    {
      title: "Slack video and tutorials",
      icon: SlackVideoSvg,
      bgColor: "#EDE7ED",
    },
  ];

  return (
    <div
      className={`${
        helpDesk ? "right-0" : "-right-full"
      } transition-all fixed top-0 sm:max-w-[350px] overflow-y-scroll scrollbar z-[60] w-full bg-white dark:bg-[#191B1E] border-l h-full shadow-[0_4px_#0000000d,0_0_20px_#0000001a] mt-[99px] pb-16 md:mt-[56px]`}
    >
      <div className="py-4 border-b border-b-[#E2E2E2] sticky top-0 dark:bg-[#1F2225] bg-white z-50">
        <div className="flex items-center justify-between px-5">
          <h2 className="text-lg text-[#1D1C1D] dark:text-white font-bold leading-[100%]">
            Help
          </h2>
          <div className="flex items-center gap-4">
            <button>
              <Keyboard className="text-black dark:text-white size-5" />
            </button>
            <button>
              <Cake className="text-black dark:text-white size-5 relative -top-0.5" />
            </button>
            <button onClick={() => setHelpDesk(false)}>
              <X className="text-black dark:text-white size-5 cursor-pointer" />
            </button>
          </div>
        </div>
      </div>
      <div className="p-4">
        <h2 className="text-xs text-[#1d1c1db3] font-bold leading-[133%]">
          Find answers quickly
        </h2>
        <div className="flex items-center gap-3 py-2.5 px-2 border rounded-md mt-3 border-[#E2E2E2]">
          <Search className="text-black dark:text-white" />
          <input
            className="text-sm outline-none border-none w-full placeholder:text-[#1D1C1D] text-black dark:text-white"
            placeholder="How Can We Help?"
            type="search"
          />
        </div>
      </div>
      <div className="w-full max-w-md px-4">
        {/* Top Row */}
        <div className="flex items-center justify-between text-sm text-[#1d1c1db3] dark:text-white font-bold mb-4">
          <span>✨ Discover more</span>
          <span>
            {currentIndex + 1}/{slides.length}
          </span>
        </div>

        {/* Slider */}
        <Swiper
          modules={[Navigation]}
          spaceBetween={16}
          slidesPerView={1}
          navigation={{
            nextEl: ".next-button",
            prevEl: ".prev-button",
          }}
          onSlideChange={(swiper) => setCurrentIndex(swiper.activeIndex)}
          className="relative"
        >
          {slides.map((slide, index) => (
            <SwiperSlide key={index}>
              <div className="border rounded-xl overflow-hidden bg-white shadow-sm">
                <div className="p-4">
                  <h3 className="text-sm text-[#1D1C1D] dark:text-white font-bold">
                    {slide.title}
                  </h3>
                  <p className="text-sm text-[#1D1C1D] dark:text-white">{slide.subtitle}</p>
                </div>
                <div className="relative">
                  <img
                    src={slide.image}
                    alt=""
                    className="w-full h-40 object-cover"
                  />
                  {slide.isNew && (
                    <span className="absolute top-20 left-2 bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded-full">
                      NEW
                    </span>
                  )}
                </div>
              </div>
            </SwiperSlide>
          ))}

          {/* Navigation Button (Right only like Slack UI) */}
          <div className="next-button absolute top-1/2 right-0 transform -translate-y-1/2 bg-white border rounded-full p-1 shadow cursor-pointer z-10 hover:bg-gray-100">
            <svg
              className="w-4 h-4 text-gray-700"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </Swiper>
      </div>
      <div className="mt-6">
        <div className="mb-4 px-5">
          <div className="flex items-center gap-3 text-sm text-[#1d1c1db3] font-bold">
            <Aperture /> Explore more topics
          </div>
          <div className="mt-3 space-y-2">
            {helpItems.map((item, index) => (
              <div
                key={index}
                className="!border-[#E2E2E2] border p-3 rounded-md flex items-center gap-3"
              >
                <div
                  className="rounded-md size-9 flex items-center justify-center"
                  style={{ backgroundColor: item.bgColor }}
                >
                  <img src={item.icon} alt="icon" />
                </div>
                <h3 className="text-sm text-[#1D1C1D] dark:text-white font-bold">
                  {item.title}
                </h3>
              </div>
            ))}
          </div>
        </div>
        <div className="flex px-5 items-center gap-3 text-sm text-[#1d1c1db3] font-bold">
          <CircleHelp className="text-black dark:text-white" size={16} /> Help catogries
        </div>
        <div className="mt-4 px-5">
          <Link
            to={""}
            className="text-[#1264a3] text-xs mt-2 flex items-center gap-2 leading-[133%]"
          >
            Getting started
            <ArrowRight className="text-[#1264a3]" size={16} />
          </Link>
          <Link
            to={""}
            className="text-[#1264a3] text-xs mt-2 flex items-center gap-2 leading-[133%]"
          >
            Using Slack
            <ArrowRight className="text-[#1264a3]" size={16} />
          </Link>
          <Link
            to={""}
            className="text-[#1264a3] text-xs mt-2 flex items-center gap-2 leading-[133%]"
          >
            your profile & preferences
            <ArrowRight className="text-[#1264a3]" size={16} />
          </Link>
          <Link
            to={""}
            className="text-[#1264a3] text-xs mt-2 flex items-center gap-2 leading-[133%]"
          >
            Connect tools & automate tasks
            <ArrowRight className="text-[#1264a3]" size={16} />
          </Link>
          <Link
            to={""}
            className="text-[#1264a3] text-xs mt-2 flex items-center gap-2 leading-[133%]"
          >
            Workspace administration
            <ArrowRight className="text-[#1264a3]" size={16} />
          </Link>
          <Link
            to={""}
            className="text-[#1264a3] text-xs mt-2 flex items-center gap-2 leading-[133%]"
          >
            Tutorials & videos
            <ArrowRight className="text-[#1264a3]" size={16} />
          </Link>
        </div>
        <div className="py-5 border-t mt-4">
          <div className=" px-5 flex justify-between items-center ">
            <Link
              to={""}
              className="text-[#1264a3] font-bold text-xs mt-2 flex items-center gap-2 leading-[133%]"
            >
              Help requests
              <MdEditSquare className="text-[#1264a3]" size={16} />
            </Link>
            <button className="max-w-[132px] w-full text-[#1D1C1D] dark:text-white font-bold text-sm h-9 border rounded-md">
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;
