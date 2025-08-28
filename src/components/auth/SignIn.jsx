import React from "react";
import { Link } from "react-router-dom";
import SlackLogo from "../../assets/images/png/slack_logo.svg";
import { RiGlobalLine } from "react-icons/ri";

const SignIn = () => {
  return (
    <div>
      <div className="w-full min-h-screen flex justify-between flex-col px-4 dark:bg-[#191B1E]">
        <div></div>
        <form className="w-full">
          <img
            className="mx-auto"
            width={102}
            height={26}
            src={SlackLogo}
            alt="slack logo"
          />
          <h2 className="text-3xl md:text-4xl lg:text-5xl text-center leading-[100%] text-[#1c1d1c] mt-6 md:mt-8 lg:mt-12 font-bold">
            Sign in to your workspace
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-[#454245] leading-[100%] text-center mx-auto max-w-[700px] mt-4">
            Enter your workspace’s Slack URL
          </p>
          <div className="max-w-[500px] w-full mx-auto mt-8">
            <input
              required
              className="border-[#5e5d6073] focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out outline-none w-full border rounded-xl px-3 h-11 mb-4 text-lg"
              type="email"
              placeholder="your-workspace.slack.com"
            />
            <button className="bg-[#4a154b] rounded-xl font-bold text-white w-full text-lg leading-[100%] px-3 h-11">
              Continue
            </button>
            <p className="text-[#454245] text-xs sm:text-sm leading-[100%] mt-3">
              Don’t know your workspace URL?{" "}
              <Link to="/login" className="text-[#1264a3] font-bold">
                Find your workspaces
              </Link>
            </p>
            <p className="text-[#454245] text-xs sm:text-sm leading-[100%] mt-3">
              Trying to sign in to a{" "}
              <Link to="/home" className="text-[#1264a3] font-bold">
                GovSlack Workspace?
              </Link>
            </p>
            <p className="text-[#454245] text-xs sm:text-sm leading-[100%] mt-3">
              Looking to create a workspace instead?{" "}
              <Link to="/home" className="text-[#1264a3] font-bold">
                Create a new workspace
              </Link>
            </p>
          </div>
        </form>
        <div className="flex items-center flex-wrap gap-3 sm:gap-4 md:gap-6 justify-center py-6">
          <Link className="text-[#696969]" to="/home">
            Privacy & Terms
          </Link>
          <Link className="text-[#696969]" to="/home">
            Contact Us
          </Link>
          {/* <Link className="text-[#696969]" to="/home">
            <RiGlobalLine /> Change region
          </Link> */}
        </div>
      </div>
    </div>
  );
};

export default SignIn;
